import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, RefreshCw, Camera } from 'lucide-react';
import { ImageData } from '@/lib/types';
import { useLanguage } from './LanguageContext';

interface UploadSectionProps {
  originalImage: ImageData | null;
  aspectRatio: string;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement> | { target: { files: FileList } }) => void;
  onRecrop?: () => void;
  onWebcamOpen?: () => void;
  isTeamMode?: boolean;
}

export function UploadSection({ originalImage, aspectRatio, handleFileUpload, onRecrop, onWebcamOpen, isTeamMode }: UploadSectionProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const getAspectClass = () => {
    switch (aspectRatio) {
      case '1:1': return 'aspect-square';
      case '3:4': return 'aspect-[3/4]';
      case '4:3': return 'aspect-[4/3]';
      case '9:16': return 'aspect-[9/16]';
      case '16:9': return 'aspect-video';
      default: return 'aspect-[3/4]';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload({ target: { files: e.dataTransfer.files } });
    }
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">1. {t('uploadTitle')}</h2>
        {onWebcamOpen && !originalImage && (
          <button 
            onClick={onWebcamOpen}
            className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Camera className="w-3 h-3" />
            {t('webcamTitle').toUpperCase()}
          </button>
        )}
      </div>
      
      <div 
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 overflow-hidden ${isDragging ? 'border-zinc-500 dark:border-zinc-400 bg-zinc-100 dark:bg-zinc-800' : originalImage ? 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900' : 'border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600 bg-zinc-100/50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800'} ${getAspectClass()} flex flex-col items-center justify-center`}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
          accept="image/*" 
          multiple={isTeamMode}
          className="hidden" 
        />
        
        <AnimatePresence mode="wait">
          {originalImage ? (
            <motion.img 
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              src={`data:${originalImage.mimeType};base64,${originalImage.data}`} 
              alt="Original selfie" 
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <motion.div 
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-400 transition-colors p-6 text-center"
            >
              <Upload className="w-10 h-10 mb-4" />
              <p className="font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                {isDragging ? t('uploadSubtitle') : isTeamMode ? t('addMore') : t('uploadSubtitle')}
              </p>
              <p className="text-sm">JPG, PNG up to 10MB {isTeamMode && '(Batch Supported)'}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {originalImage && (
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
            <span className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 shadow-lg">
              <RefreshCw className="w-4 h-4" /> {t('clear')}
            </span>
            <div className="flex gap-2">
              {onRecrop && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onRecrop();
                  }}
                  className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 shadow-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
                >
                  Adjust Crop
                </button>
              )}
              {onWebcamOpen && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onWebcamOpen();
                  }}
                  className="bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 shadow-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                >
                  <Camera className="w-4 h-4" /> Retake
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
