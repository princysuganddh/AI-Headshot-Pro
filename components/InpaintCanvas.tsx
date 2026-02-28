import { useRef, useEffect, useState } from 'react';
import NextImage from 'next/image';
import { ImageData } from '@/lib/types';
import { useLanguage } from './LanguageContext';

interface InpaintCanvasProps {
  image: ImageData;
  onMaskChange: (mask: string | null) => void;
  brushSize?: number;
}

export function InpaintCanvas({ image, onMaskChange, brushSize = 40, showMask = true }: InpaintCanvasProps & { showMask?: boolean }) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Update canvas opacity based on showMask
    canvas.style.opacity = showMask ? '0.7' : '0';
  }, [showMask]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    img.src = `data:${image.mimeType};base64,${image.data}`;
  }, [image]);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const containerRatio = rect.width / rect.height;
    const canvasRatio = canvas.width / canvas.height;
    
    let renderWidth = rect.width;
    let renderHeight = rect.height;
    let offsetX = 0;
    let offsetY = 0;

    if (containerRatio > canvasRatio) {
      renderWidth = rect.height * canvasRatio;
      offsetX = (rect.width - renderWidth) / 2;
    } else {
      renderHeight = rect.width / canvasRatio;
      offsetY = (rect.height - renderHeight) / 2;
    }

    const scaleX = canvas.width / renderWidth;
    const scaleY = canvas.height / renderHeight;

    const x = (clientX - rect.left - offsetX) * scaleX;
    const y = (clientY - rect.top - offsetY) * scaleY;

    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const coords = getCoordinates(e);
    if (!coords) return;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      ctx.fillStyle = 'rgba(255, 255, 255, 1)';
      ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const coords = getCoordinates(e);
    if (!coords) return;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(coords.x, coords.y);
      ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tCtx = tempCanvas.getContext('2d');
      if (tCtx) {
        tCtx.fillStyle = 'black';
        tCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        tCtx.drawImage(canvas, 0, 0);
        onMaskChange(tempCanvas.toDataURL('image/png'));
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-zinc-900 dark:bg-zinc-950">
      {/* Base Image */}
      <div className="absolute inset-0 w-full h-full">
        <NextImage
          src={`data:${image.mimeType};base64,${image.data}`}
          alt="Base"
          fill
          className="object-contain pointer-events-none"
          unoptimized
        />
      </div>
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="absolute inset-0 w-full h-full object-contain cursor-crosshair touch-none opacity-70"
        style={{ zIndex: 10 }}
      />
      <div className="absolute top-4 left-4 bg-black/50 dark:bg-black/70 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 pointer-events-none" style={{ zIndex: 20 }}>
        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
        {t('drawTip')}
      </div>
    </div>
  );
}
