'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import Image from 'next/image';
import { Camera, X, RefreshCw, Check, Info, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from './LanguageContext';

interface WebcamCaptureProps {
  onCapture: (image: string) => void;
  onClose: () => void;
}

export function WebcamCapture({ onCapture, onClose }: WebcamCaptureProps) {
  const { t } = useLanguage();
  const webcamRef = useRef<Webcam>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
    }
  }, [webcamRef]);

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onClose();
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const toggleFacingMode = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 md:p-8"
    >
      <div className="relative w-full max-w-2xl bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="absolute top-0 inset-x-0 p-6 flex items-center justify-between z-30 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{t('poseGuide')}</h3>
              <p className="text-xs text-zinc-400">{t('poseGuideDesc')}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Camera Stage */}
        <div className="relative flex-1 aspect-[3/4] md:aspect-video bg-zinc-900 flex items-center justify-center overflow-hidden">
          {!capturedImage ? (
            <>
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={{
                  facingMode: facingMode,
                  width: 1280,
                  height: 720,
                }}
                onUserMedia={() => setIsCameraReady(true)}
                onUserMediaError={(err) => setError(err.toString())}
                className="w-full h-full object-cover"
              />
              
              {/* Camera Controls Overlay */}
              {isCameraReady && (
                <div className="absolute top-4 right-4 z-40">
                  <button 
                    onClick={toggleFacingMode}
                    className="p-3 bg-black/50 hover:bg-black/70 backdrop-blur-md rounded-full text-white border border-white/20 transition-all shadow-lg"
                    title="Switch Camera"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* Pose Guide Overlay */}
              {isCameraReady && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  {/* Silhouette Guide */}
                  <svg 
                    viewBox="0 0 400 500" 
                    className="w-full h-full opacity-40 text-white"
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                    strokeDasharray="8 8"
                  >
                    {/* Head Oval */}
                    <ellipse cx="200" cy="180" rx="70" ry="90" />
                    {/* Shoulders */}
                    <path d="M80,450 Q80,350 130,320 L270,320 Q320,350 320,450" />
                    {/* Eye Line */}
                    <line x1="150" y1="180" x2="250" y2="180" opacity="0.5" />
                    {/* Center Line */}
                    <line x1="200" y1="100" x2="200" y2="400" opacity="0.5" />
                  </svg>

                  {/* Framing Tips */}
                  <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
                    <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 flex items-center gap-2">
                      <Info className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-medium text-white">{t('framingTip')}</span>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-zinc-950/80 backdrop-blur-sm">
                  <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                  <h4 className="text-white font-semibold mb-2">{t('cameraError')}</h4>
                  <p className="text-zinc-400 text-sm mb-6">{error}</p>
                  <button 
                    onClick={onClose}
                    className="px-6 py-2 bg-white text-black rounded-full font-medium"
                  >
                    {t('goBack')}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="relative w-full h-full">
              <Image
                src={capturedImage} 
                alt="Captured" 
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          )}

          {/* Loading State */}
          {!isCameraReady && !error && !capturedImage && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <RefreshCw className="w-10 h-10 text-zinc-700 animate-spin mb-4" />
              <p className="text-zinc-500 text-sm">{t('initializingCamera')}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-8 bg-zinc-950 border-t border-zinc-900 flex items-center justify-center gap-6">
          {!capturedImage ? (
            <>
              <div className="w-14" /> {/* Spacer for balance */}
              
              <button 
                onClick={capture}
                disabled={!isCameraReady}
                className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
              >
                <div className="w-16 h-16 rounded-full border-4 border-zinc-950" />
              </button>

              <div className="w-14" /> {/* Spacer for balance */}
            </>
          ) : (
            <div className="flex items-center gap-4 w-full">
              <button 
                onClick={handleRetake}
                className="flex-1 py-4 rounded-2xl bg-zinc-900 text-white font-medium border border-zinc-800 hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                {t('retake')}
              </button>
              <button 
                onClick={handleConfirm}
                className="flex-1 py-4 rounded-2xl bg-white text-black font-bold hover:bg-zinc-100 transition-colors flex items-center justify-center gap-2 shadow-xl shadow-white/10"
              >
                <Check className="w-4 h-4" />
                {t('usePhoto')}
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
