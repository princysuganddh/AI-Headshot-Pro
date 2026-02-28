import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { getCroppedImg } from '@/lib/cropUtils';
import { ImageData } from '@/lib/types';
import { useLanguage } from './LanguageContext';

interface ImageCropperProps {
  image: ImageData;
  aspectRatio: string;
  onCropComplete: (croppedDataUrl: string) => void;
  onCancel: () => void;
}

export function ImageCropper({ image, aspectRatio, onCropComplete, onCancel }: ImageCropperProps) {
  const { t } = useLanguage();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const onCropCompleteCallback = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;
    setIsProcessing(true);
    try {
      const croppedImage = await getCroppedImg(
        `data:${image.mimeType};base64,${image.data}`,
        croppedAreaPixels
      );
      onCropComplete(croppedImage);
    } catch (e) {
      console.error(e);
      onCancel();
    } finally {
      setIsProcessing(false);
    }
  };

  const getAspectValue = () => {
    const [w, h] = aspectRatio.split(':').map(Number);
    if (w && h) return w / h;
    return 1; // Default to 1:1
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div className="bg-zinc-900 dark:bg-zinc-950 rounded-3xl overflow-hidden w-full max-w-2xl flex flex-col shadow-2xl border border-zinc-800 dark:border-zinc-800/50">
        <div className="p-6 border-b border-zinc-800 dark:border-zinc-800/50 flex items-center justify-between">
          <h3 className="text-white font-medium text-lg">{t('cropTitle')}</h3>
          <button 
            onClick={onCancel}
            className="text-zinc-400 hover:text-white transition-colors p-2 rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-800/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="relative w-full h-[50vh] min-h-[300px] max-h-[60vh] bg-black">
          <Cropper
            image={`data:${image.mimeType};base64,${image.data}`}
            crop={crop}
            zoom={zoom}
            aspect={getAspectValue()}
            onCropChange={setCrop}
            onCropComplete={onCropCompleteCallback}
            onZoomChange={setZoom}
            objectFit="contain"
          />
        </div>

        <div className="p-6 bg-zinc-900 dark:bg-zinc-950 flex flex-col sm:flex-row items-center gap-6 justify-between">
          <div className="flex-1 w-full flex items-center gap-4">
            <span className="text-zinc-400 text-sm font-medium">{t('zoom')}</span>
            <input
              type="range"
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              aria-labelledby="Zoom"
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 dark:bg-zinc-800/50 rounded-lg appearance-none cursor-pointer accent-white"
            />
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onCancel}
              className="flex-1 sm:flex-none px-6 py-3 rounded-full font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 dark:hover:bg-zinc-800/50 transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              onClick={handleConfirm}
              disabled={isProcessing}
              className="flex-1 sm:flex-none px-6 py-3 rounded-full font-medium bg-white text-zinc-900 hover:bg-zinc-100 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? t('processing') : (
                <>
                  <Check className="w-4 h-4" />
                  {t('confirmCrop')}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
