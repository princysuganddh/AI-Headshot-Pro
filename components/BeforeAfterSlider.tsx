import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import Image from 'next/image';
import { ImageData } from '@/lib/types';
import { useLanguage } from './LanguageContext';

interface BeforeAfterSliderProps {
  originalImage: ImageData;
  generatedImage: ImageData;
}

export function BeforeAfterSlider({ originalImage, generatedImage }: BeforeAfterSliderProps) {
  const { t } = useLanguage();
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min((x / rect.width) * 100, 100));
    setSliderPosition(percent);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  useEffect(() => {
    const handleWindowMove = (e: MouseEvent) => {
      if (!isDragging) return;
      handleMove(e.clientX);
    };

    const handleWindowTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      handleMove(e.touches[0].clientX);
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleWindowMove);
      window.addEventListener('touchmove', handleWindowTouchMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleWindowMove);
      window.removeEventListener('touchmove', handleWindowTouchMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full cursor-ew-resize select-none overflow-hidden rounded-2xl touch-none"
      onMouseDown={(e) => {
        setIsDragging(true);
        handleMove(e.clientX);
      }}
      onTouchStart={(e) => {
        setIsDragging(true);
        handleMove(e.touches[0].clientX);
      }}
    >
      {/* Generated Image (Background) */}
      <div className="absolute inset-0 w-full h-full">
        <Image
          src={`data:${generatedImage.mimeType};base64,${generatedImage.data}`}
          alt="Generated Headshot"
          fill
          className="object-contain pointer-events-none"
          unoptimized
        />
      </div>

      {/* Original Image (Foreground, Clipped) */}
      <div 
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
      >
        <Image
          src={`data:${originalImage.mimeType};base64,${originalImage.data}`}
          alt="Original Selfie"
          fill
          className="object-contain"
          unoptimized
        />
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white dark:bg-zinc-200 cursor-ew-resize shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10 flex items-center justify-center"
        style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
      >
        <div className="w-8 h-8 bg-white dark:bg-zinc-800 rounded-full shadow-lg flex items-center justify-center border border-zinc-200 dark:border-zinc-700">
          <div className="flex gap-1">
            <div className="w-0.5 h-3 bg-zinc-400 dark:bg-zinc-500 rounded-full" />
            <div className="w-0.5 h-3 bg-zinc-400 dark:bg-zinc-500 rounded-full" />
          </div>
        </div>
      </div>

      {/* Labels */}
      <div className="absolute top-4 left-4 bg-black/50 dark:bg-black/70 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium tracking-wide shadow-lg pointer-events-none transition-opacity duration-200" style={{ opacity: sliderPosition > 20 ? 1 : 0 }}>
        {t('original')}
      </div>
      <div className="absolute top-4 right-4 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md text-zinc-900 dark:text-zinc-100 px-3 py-1.5 rounded-full text-xs font-medium tracking-wide shadow-lg pointer-events-none transition-opacity duration-200" style={{ opacity: sliderPosition < 80 ? 1 : 0 }}>
        {t('generated')}
      </div>
    </div>
  );
}
