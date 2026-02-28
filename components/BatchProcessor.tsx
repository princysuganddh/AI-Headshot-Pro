import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, CheckCircle2, AlertCircle, Download, X, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { ImageData, BatchItem } from '@/lib/types';
import Image from 'next/image';
import { useLanguage } from './LanguageContext';

interface BatchProcessorProps {
  queue: BatchItem[];
  isProcessing: boolean;
  onRemoveItem: (id: string) => void;
  onProcessBatch: () => void;
  onClearBatch: () => void;
  onDownloadAll: () => void;
  onAddMore: (files: FileList) => void;
}

export function BatchProcessor({ 
  queue, 
  isProcessing, 
  onRemoveItem, 
  onProcessBatch, 
  onClearBatch,
  onDownloadAll,
  onAddMore
}: BatchProcessorProps) {
  const { t } = useLanguage();
  const pendingCount = queue.filter(i => i.status === 'pending').length;
  const successCount = queue.filter(i => i.status === 'success').length;
  const processingCount = queue.filter(i => i.status === 'processing').length;
  
  const progress = queue.length > 0 
    ? ((successCount + (processingCount * 0.5)) / queue.length) * 100 
    : 0;

  return (
    <div className="w-full h-full flex flex-col bg-zinc-50 dark:bg-zinc-900/50 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-900">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            {t('batchProcessor')}
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
              {t('teamMode')}
            </span>
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {queue.length} {t('imagesInQueue')} • {successCount} {t('completed')}
          </p>
        </div>
        <div className="flex gap-3">
          {successCount > 0 && (
            <button
              onClick={onDownloadAll}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {t('downloadAll')}
            </button>
          )}
          {pendingCount > 0 && !isProcessing ? (
            <button
              onClick={onProcessBatch}
              className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 shadow-lg shadow-zinc-900/10"
            >
              <RefreshCw className="w-4 h-4" />
              {t('startProcessing')}
            </button>
          ) : isProcessing ? (
            <button
              disabled
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 rounded-xl text-sm font-medium flex items-center gap-2 cursor-not-allowed"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('processing')}
            </button>
          ) : (
            <button
              onClick={onClearBatch}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 rounded-xl text-sm font-medium transition-colors"
            >
              {t('clearQueue')}
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {isProcessing && (
        <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800">
          <motion.div 
            className="h-full bg-emerald-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      )}

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {queue.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm group"
              >
                <div className="aspect-[3/2] relative bg-zinc-100 dark:bg-zinc-950 flex">
                  {/* Original */}
                  <div className="flex-1 relative border-r border-zinc-200 dark:border-zinc-800">
                    {item.originalImage ? (
                      <Image
                        src={`data:${item.originalImage.mimeType};base64,${item.originalImage.data}`}
                        alt="Original"
                        fill
                        className="object-cover opacity-80"
                        unoptimized
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ImageIcon className="w-6 h-6 text-zinc-300 dark:text-zinc-700" />
                      </div>
                    )}
                    <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/50 backdrop-blur-md rounded-full text-[10px] text-white font-medium">
                      {t('original')}
                    </div>
                  </div>

                  {/* Result */}
                  <div className="flex-1 relative">
                    {item.generatedImage ? (
                      <Image
                        src={`data:${item.generatedImage.mimeType};base64,${item.generatedImage.data}`}
                        alt="Generated"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-zinc-50 dark:bg-zinc-900/50">
                        {item.status === 'processing' ? (
                          <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
                        ) : item.status === 'error' ? (
                          <AlertCircle className="w-6 h-6 text-red-500" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Status Overlay */}
                  {item.status === 'success' && (
                    <div className="absolute top-2 right-2 px-2 py-0.5 bg-emerald-500 text-white rounded-full text-[10px] font-medium flex items-center gap-1 shadow-lg">
                      <CheckCircle2 className="w-3 h-3" /> {t('done')}
                    </div>
                  )}
                </div>

                <div className="p-3 flex items-center justify-between">
                  <div className="truncate pr-2">
                    <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                      {item.file.name}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      {(item.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {item.generatedImage && (
                      <a
                        href={`data:${item.generatedImage.mimeType};base64,${item.generatedImage.data}`}
                        download={`headshot-${item.id}.jpg`}
                        className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        title={t('download')}
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      disabled={isProcessing && item.status === 'processing'}
                      className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-30"
                      title={t('remove')}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                {item.error && (
                  <div className="px-3 pb-3 pt-0">
                    <p className="text-[10px] text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg border border-red-100 dark:border-red-900/30">
                      {item.error}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Upload More Card */}
          {!isProcessing && (
             <label className="aspect-[3/2] flex flex-col items-center justify-center gap-3 bg-zinc-50 dark:bg-zinc-900/30 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group">
               <div className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                 <RefreshCw className="w-5 h-5 text-zinc-400 dark:text-zinc-500" />
               </div>
               <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('addMore')}</span>
               <input 
                type="file" 
                multiple 
                accept="image/*" 
                className="hidden" 
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    onAddMore(e.target.files);
                  }
                }} 
              />
             </label>
          )}
        </div>
      </div>
    </div>
  );
}
