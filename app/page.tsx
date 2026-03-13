'use client';

import React, { useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Wand2, Loader2, ChevronRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { BatchProcessor } from '@/components/BatchProcessor';
import { UploadSection } from '@/components/UploadSection';
import { StyleSelector } from '@/components/StyleSelector';
import { CustomizationPanel } from '@/components/CustomizationPanel';
import { ResultPanel } from '@/components/ResultPanel';
import { ImageCropper } from '@/components/ImageCropper';
import { WebcamCapture } from '@/components/WebcamCapture';
import { SessionHistory } from '@/components/SessionHistory';
import { useHeadshotGenerator } from '@/hooks/useHeadshotGenerator';
import { useLanguage } from '@/components/LanguageContext';

import { useCustomizationStore } from '@/store/useCustomizationStore';

export default function Page() {
  const { t } = useLanguage();
  const store = useCustomizationStore();
  const {
    originalImage,
    croppedImage,
    isCropping,
    setIsCropping,
    isWebcamOpen,
    setIsWebcamOpen,
    generatedImage,
    history,
    activeHistoryId,
    isGenerating,
    loadingMessage,
    faceValidationWarning,
    setFaceValidationWarning,
    isEditing,
    isEnhancingPrompt,
    enhancePrompt,
    editPrompt,
    setEditPrompt,
    error,
    handleFileUpload,
    handleWebcamCapture,
    handleCropComplete,
    generateHeadshot,
    editHeadshot,
    upscaleHeadshot,
    handleDownload,
    loadHistoryItem,
    undoEdit,
    redoEdit,
    canUndo,
    canRedo,
    activeHistoryItem,
    jumpToHistoryState,
    batchQueue,
    isBatchProcessing,
    addToBatch,
    processBatch,
    removeFromBatch,
    clearBatch,
    removeBackground
  } = useHeadshotGenerator();

  const resultPanelRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    if (isGenerating && resultPanelRef.current) {
      // On mobile, scroll to the result panel when generation starts
      if (window.innerWidth < 768) {
        resultPanelRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [isGenerating]);

  return (
    <main className="flex flex-col md:flex-row h-auto md:h-screen w-full bg-zinc-50 dark:bg-zinc-950 overflow-x-hidden font-sans text-zinc-900 dark:text-zinc-100">
      {/* Sidebar */}
      <aside className="w-full md:w-[380px] shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 h-auto md:h-full relative z-20 shadow-xl shadow-zinc-200/50 dark:shadow-zinc-900/50">
        <Header />
        
        <div className="flex-1 px-6 pb-6 md:pb-24 space-y-8 md:overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
          <UploadSection 
            originalImage={croppedImage || originalImage} 
            aspectRatio={store.selectedRatio}
            handleFileUpload={handleFileUpload} 
            onRecrop={() => setIsCropping(true)}
            onWebcamOpen={() => setIsWebcamOpen(true)}
            isTeamMode={store.isTeamMode}
          />

          <AnimatePresence mode="wait">
            {originalImage && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="space-y-6">
                  <StyleSelector 
                    selectedStyle={store.selectedStyle} 
                    setSelectedStyle={(val: string) => store.setField('selectedStyle', val)} 
                    customStyleText={store.customStyleText}
                    setCustomStyleText={(val: string) => store.setField('customStyleText', val)}
                  />
                  
                  <CustomizationPanel />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Fixed Footer for Generate Button */}
        {originalImage && (
          <div className="p-6 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 z-30 sticky bottom-0 md:absolute md:bottom-0 md:left-0 md:right-0">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => generateHeadshot()}
              disabled={isGenerating}
              className="w-full bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 rounded-xl py-4 px-6 font-medium text-lg flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl shadow-zinc-900/20 dark:shadow-zinc-100/10"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('generating')}
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  {t('generateBtn')}
                </>
              )}
            </motion.button>
          </div>
        )}
      </aside>

      {/* Main Stage */}
      <section ref={resultPanelRef} className="flex-1 flex flex-col relative min-h-screen md:min-h-0 md:h-full overflow-hidden bg-zinc-100/50 dark:bg-zinc-950/50">
        {batchQueue.length > 0 ? (
          <BatchProcessor
            queue={batchQueue}
            isProcessing={isBatchProcessing}
            onRemoveItem={removeFromBatch}
            onProcessBatch={processBatch}
            onClearBatch={clearBatch}
            onAddMore={addToBatch}
            onDownloadAll={() => {
              batchQueue.forEach(item => {
                if (item.generatedImage) {
                  const link = document.createElement('a');
                  link.href = item.generatedImage.url;
                  link.download = `headshot-${item.id}.jpg`;
                  link.click();
                }
              });
            }}
          />
        ) : (
          <ResultPanel 
            error={error}
            isGenerating={isGenerating}
            loadingMessage={loadingMessage}
            faceValidationWarning={faceValidationWarning}
            onContinueGeneration={() => generateHeadshot(true)}
            onCancelGeneration={() => setFaceValidationWarning(null)}
            originalImage={croppedImage || originalImage}
            generatedImage={generatedImage}
            isEditing={isEditing}
            isEnhancingPrompt={isEnhancingPrompt}
            enhancePrompt={enhancePrompt}
            editPrompt={editPrompt}
            setEditPrompt={setEditPrompt}
            editHeadshot={editHeadshot}
            handleDownload={handleDownload}
            upscaleHeadshot={upscaleHeadshot}
            canUndo={canUndo}
            canRedo={canRedo}
            undoEdit={undoEdit}
            redoEdit={redoEdit}
            activeHistoryItem={activeHistoryItem}
            onSelectHistoryState={jumpToHistoryState}
            removeBackground={removeBackground}
          />
        )}
        
        {/* History Strip */}
        {history.length > 0 && (
          <div className="shrink-0 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 z-20">
             <SessionHistory 
              history={history} 
              activeHistoryId={activeHistoryId} 
              onSelect={loadHistoryItem} 
            />
          </div>
        )}
      </section>

      {/* Cropper Overlay */}
      <AnimatePresence>
        {isCropping && originalImage && (
          <ImageCropper 
            image={originalImage} 
            aspectRatio={store.selectedRatio}
            onCropComplete={handleCropComplete} 
            onCancel={() => setIsCropping(false)} 
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isWebcamOpen && (
          <WebcamCapture 
            onCapture={handleWebcamCapture}
            onClose={() => setIsWebcamOpen(false)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
