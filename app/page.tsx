'use client';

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

export default function Page() {
  const { t } = useLanguage();
  const {
    originalImage,
    croppedImage,
    referenceImage,
    setReferenceImage,
    isCropping,
    setIsCropping,
    isWebcamOpen,
    setIsWebcamOpen,
    selectedStyle,
    setSelectedStyle,
    customStyleText,
    setCustomStyleText,
    selectedAttire,
    setSelectedAttire,
    customAttireText,
    setCustomAttireText,
    selectedColor,
    setSelectedColor,
    customColorText,
    setCustomColorText,
    selectedBackground,
    setSelectedBackground,
    customBackgroundText,
    setCustomBackgroundText,
    selectedRatio,
    setSelectedRatio,
    selectedEyewear,
    setSelectedEyewear,
    customEyewearText,
    setCustomEyewearText,
    selectedHairstyle,
    setSelectedHairstyle,
    customHairstyleText,
    setCustomHairstyleText,
    selectedPose,
    setSelectedPose,
    customPoseText,
    setCustomPoseText,
    selectedLighting,
    setSelectedLighting,
    customLightingText,
    setCustomLightingText,
    lightingDirection,
    setLightingDirection,
    appearanceHints,
    setAppearanceHints,
    backgroundBlur,
    setBackgroundBlur,
    lightingWarmth,
    setLightingWarmth,
    expressionIntensity,
    setExpressionIntensity,
    skinSmoothing,
    setSkinSmoothing,
    teethWhitening,
    setTeethWhitening,
    eyeBrightening,
    setEyeBrightening,
    filmGrain,
    setFilmGrain,
    realismLevel,
    setRealismLevel,
    isTeamMode,
    setIsTeamMode,
    teamStyleConfig,
    lockTeamStyle,
    unlockTeamStyle,
    resetCustomization,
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
    handleReferenceUpload,
    handleWardrobeUpload,
    handleCropComplete,
    wardrobeImage,
    setWardrobeImage,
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

  return (
    <main className="flex flex-col md:flex-row h-auto md:h-screen w-full bg-zinc-50 dark:bg-zinc-950 overflow-x-hidden font-sans text-zinc-900 dark:text-zinc-100">
      {/* Sidebar */}
      <aside className="w-full md:w-[380px] shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 h-auto md:h-full relative z-20 shadow-xl shadow-zinc-200/50 dark:shadow-zinc-900/50">
        <Header />
        
        <div className="flex-1 px-6 pb-6 md:pb-24 space-y-8 md:overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
          <UploadSection 
            originalImage={croppedImage || originalImage} 
            aspectRatio={selectedRatio}
            handleFileUpload={handleFileUpload} 
            onRecrop={() => setIsCropping(true)}
            onWebcamOpen={() => setIsWebcamOpen(true)}
            isTeamMode={isTeamMode}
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
                    selectedStyle={selectedStyle} 
                    setSelectedStyle={setSelectedStyle} 
                    customStyleText={customStyleText}
                    setCustomStyleText={setCustomStyleText}
                  />
                  
                  <CustomizationPanel 
                    selectedAttire={selectedAttire} setSelectedAttire={setSelectedAttire}
                    customAttireText={customAttireText} setCustomAttireText={setCustomAttireText}
                    selectedColor={selectedColor} setSelectedColor={setSelectedColor}
                    customColorText={customColorText} setCustomColorText={setCustomColorText}
                    selectedBackground={selectedBackground} setSelectedBackground={setSelectedBackground}
                    customBackgroundText={customBackgroundText} setCustomBackgroundText={setCustomBackgroundText}
                    selectedRatio={selectedRatio} setSelectedRatio={setSelectedRatio}
                    selectedEyewear={selectedEyewear} setSelectedEyewear={setSelectedEyewear}
                    customEyewearText={customEyewearText} setCustomEyewearText={setCustomEyewearText}
                    selectedHairstyle={selectedHairstyle} setSelectedHairstyle={setSelectedHairstyle}
                    customHairstyleText={customHairstyleText} setCustomHairstyleText={setCustomHairstyleText}
                    selectedPose={selectedPose} setSelectedPose={setSelectedPose}
                    customPoseText={customPoseText} setCustomPoseText={setCustomPoseText}
                    selectedLighting={selectedLighting} setSelectedLighting={setSelectedLighting}
                    customLightingText={customLightingText} setCustomLightingText={setCustomLightingText}
                    lightingDirection={lightingDirection} setLightingDirection={setLightingDirection}
                    appearanceHints={appearanceHints} setAppearanceHints={setAppearanceHints}
                    backgroundBlur={backgroundBlur} setBackgroundBlur={setBackgroundBlur}
                    lightingWarmth={lightingWarmth} setLightingWarmth={setLightingWarmth}
                    expressionIntensity={expressionIntensity} setExpressionIntensity={setExpressionIntensity}
                    skinSmoothing={skinSmoothing} setSkinSmoothing={setSkinSmoothing}
                    teethWhitening={teethWhitening} setTeethWhitening={setTeethWhitening}
                    eyeBrightening={eyeBrightening} setEyeBrightening={setEyeBrightening}
                    filmGrain={filmGrain} setFilmGrain={setFilmGrain}
                    realismLevel={realismLevel} setRealismLevel={setRealismLevel}
                    isTeamMode={isTeamMode} setIsTeamMode={setIsTeamMode}
                    teamStyleConfig={teamStyleConfig}
                    lockTeamStyle={lockTeamStyle}
                    unlockTeamStyle={unlockTeamStyle}
                    onReset={resetCustomization}
                    referenceImage={referenceImage}
                    setReferenceImage={setReferenceImage}
                    handleReferenceUpload={handleReferenceUpload}
                    wardrobeImage={wardrobeImage}
                    setWardrobeImage={setWardrobeImage}
                    handleWardrobeUpload={handleWardrobeUpload}
                  />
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
              onClick={() => generateHeadshot(false)}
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
      <section className="flex-1 flex flex-col relative h-[600px] md:h-full overflow-hidden bg-zinc-100/50 dark:bg-zinc-950/50 min-h-[50vh]">
        <div className="flex-1 relative min-h-0">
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
                    link.href = `data:${item.generatedImage.mimeType};base64,${item.generatedImage.data}`;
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
        </div>
        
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
            aspectRatio={selectedRatio}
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
