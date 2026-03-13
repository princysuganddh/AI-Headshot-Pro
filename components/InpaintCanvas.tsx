import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import NextImage from 'next/image';
import { ZoomIn, ZoomOut, Maximize, Undo2, Redo2, Move } from 'lucide-react';
import { ImageState } from '@/lib/types';
import { useLanguage } from './LanguageContext';
import { useInpaintCanvas } from '@/hooks/useInpaintCanvas';

export interface InpaintCanvasHandle {
  getMaskDataUrl: () => string | null;
}

interface InpaintCanvasProps {
  image: ImageState;
  onMaskChange: (mask: string | null) => void;
  brushSize?: number;
  showMask?: boolean;
}

export const InpaintCanvas = forwardRef<InpaintCanvasHandle, InpaintCanvasProps>(
  ({ image, onMaskChange, brushSize = 40, showMask = true }, ref) => {
    const { t } = useLanguage();
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
    const [showCursor, setShowCursor] = useState(false);

    // Load image dimensions
    useEffect(() => {
      const img = new Image();
      img.onload = () => {
        setDimensions({ width: img.width, height: img.height });
      };
      img.src = image.url;
    }, [image]);

    const {
      canvasRef,
      startDrawing,
      draw,
      stopDrawing,
      undo,
      redo,
      getMaskDataUrl,
      canUndo,
      canRedo,
      scale,
      offset,
      zoomIn,
      zoomOut,
      resetZoom,
      isPanning
    } = useInpaintCanvas({
      width: dimensions.width,
      height: dimensions.height,
      onMaskChange,
      brushSize
    });

    useImperativeHandle(ref, () => ({
      getMaskDataUrl
    }));

  // Update cursor position
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setCursorPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
    draw(e);
  };

  // Sync canvas opacity
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.style.opacity = showMask ? '0.6' : '0';
    }
  }, [showMask, canvasRef]);

  if (!dimensions.width) return null;

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-zinc-900/50 dark:bg-zinc-950/50 select-none group"
      onMouseEnter={() => setShowCursor(true)}
      onMouseLeave={() => {
        setShowCursor(false);
        stopDrawing();
      }}
      onMouseMove={handleMouseMove}
    >
      {/* Zoom/Pan Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
        <div className="bg-white/90 dark:bg-zinc-800/90 backdrop-blur-md rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700 p-1 flex flex-col gap-1">
          <button onClick={zoomIn} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-md text-zinc-700 dark:text-zinc-300" title="Zoom In">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={zoomOut} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-md text-zinc-700 dark:text-zinc-300" title="Zoom Out">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button onClick={resetZoom} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-md text-zinc-700 dark:text-zinc-300" title="Reset View">
            <Maximize className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white/90 dark:bg-zinc-800/90 backdrop-blur-md rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700 p-1 flex flex-col gap-1">
          <button 
            onClick={undo} 
            disabled={!canUndo}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-md text-zinc-700 dark:text-zinc-300 disabled:opacity-30" 
            title="Undo Mask"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button 
            onClick={redo} 
            disabled={!canRedo}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-md text-zinc-700 dark:text-zinc-300 disabled:opacity-30" 
            title="Redo Mask"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 pointer-events-none z-30">
        {isPanning ? (
          <>
            <Move className="w-3 h-3" />
            <span>Panning Mode</span>
          </>
        ) : (
          <>
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>{t('drawTip') || 'Draw to mask area'} (Alt+Drag to Pan)</span>
          </>
        )}
      </div>

      {/* Transform Container */}
      <div 
        className="relative transition-transform duration-75 ease-out origin-center will-change-transform"
        style={{
          width: dimensions.width,
          height: dimensions.height,
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          cursor: isPanning ? 'grabbing' : 'none' // Hide default cursor when drawing
        }}
      >
        {/* Base Image */}
        <NextImage
          src={image.url}
          alt="Base"
          fill
          className="object-contain pointer-events-none select-none"
          unoptimized
          priority
        />
        
        {/* Mask Canvas */}
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseUp={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 w-full h-full touch-none"
          style={{ 
            zIndex: 10,
            imageRendering: 'pixelated' // Keep mask sharp
          }}
        />
      </div>

      {/* Custom Brush Cursor (Outside transform container to stay consistent size relative to screen? No, should scale with zoom? No, brush size is relative to image pixels) */}
      {/* Wait, if brushSize is 40px on image, and we zoom 2x, it should look like 80px on screen. */}
      {/* The cursor should visually match the paint stroke. */}
      {showCursor && !isPanning && (
        <div 
          className="absolute pointer-events-none rounded-full border border-white/80 bg-white/20 shadow-sm z-50"
          style={{
            left: cursorPos.x,
            top: cursorPos.y,
            width: brushSize * scale,
            height: brushSize * scale,
            transform: 'translate(-50%, -50%)',
          }}
        />
      )}
    </div>
  );
});

InpaintCanvas.displayName = 'InpaintCanvas';
