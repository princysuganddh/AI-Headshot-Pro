import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { ImageState, HistoryItem } from '@/lib/types';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import { InpaintCanvas } from '@/components/InpaintCanvas';
import { SocialExportModal } from '@/components/SocialExportModal';
import { ResultToolbar } from './result/ResultToolbar';
import { CommandPalette } from './result/CommandPalette';

interface ResultPanelProps {
  error: string | null;
  isGenerating: boolean;
  loadingMessage: string;
  faceValidationWarning: string | null;
  onContinueGeneration: () => void;
  onCancelGeneration: () => void;
  originalImage: ImageState | null;
  generatedImage: ImageState | null;
  isEditing: boolean;
  isEnhancingPrompt: boolean;
  enhancePrompt: () => void;
  editPrompt: string;
  setEditPrompt: (prompt: string) => void;
  editHeadshot: (promptOverride?: string, maskDataUrl?: string) => void;
  handleDownload: () => void;
  upscaleHeadshot: (resolution: '2K' | '4K') => void;
  canUndo: boolean;
  canRedo: boolean;
  undoEdit: () => void;
  redoEdit: () => void;
  activeHistoryItem?: HistoryItem;
  onSelectHistoryState?: (index: number) => void;
  removeBackground: () => void;
}

export function ResultPanel({
  error,
  isGenerating,
  loadingMessage,
  faceValidationWarning,
  onContinueGeneration,
  onCancelGeneration,
  originalImage,
  generatedImage,
  isEditing,
  isEnhancingPrompt,
  enhancePrompt,
  editPrompt,
  setEditPrompt,
  editHeadshot,
  handleDownload,
  upscaleHeadshot,
  canUndo,
  canRedo,
  undoEdit,
  redoEdit,
  activeHistoryItem,
  onSelectHistoryState,
  removeBackground
}: ResultPanelProps) {
  const [comparisonMode, setComparisonMode] = useState<'slider' | 'side-by-side' | 'inpaint'>('slider');
  const [maskDataUrl, setMaskDataUrl] = useState<string | null>(null);
  const [clearMaskKey, setClearMaskKey] = useState(0);
  const [brushSize, setBrushSize] = useState(40);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [showMask, setShowMask] = useState(true);
  const [isComparing, setIsComparing] = useState(false);

  const handleEditSubmit = (overridePrompt?: string) => {
    let prompt = overridePrompt || editPrompt;
    
    // Auto-fill prompt for removal if empty in inpaint mode
    if (comparisonMode === 'inpaint' && maskDataUrl && !prompt.trim()) {
      prompt = "Regenerate the masked area to seamlessly blend with the rest of the image, improving details and fixing any artifacts.";
    }

    editHeadshot(prompt, comparisonMode === 'inpaint' && maskDataUrl ? maskDataUrl : undefined);
    setComparisonMode('slider');
    setMaskDataUrl(null);
  };

  // Determine which image to display
  const displayImage = isComparing && activeHistoryItem?.editStack?.[0] 
    ? activeHistoryItem.editStack[0] 
    : generatedImage;

  return (
    <div className="flex flex-col flex-1 h-full w-full relative">
      {/* Top Toolbar */}
      <ResultToolbar 
        comparisonMode={comparisonMode}
        setComparisonMode={setComparisonMode}
        removeBackground={removeBackground}
      />

      {/* Main Stage Area */}
      <div className="flex-1 relative w-full min-h-[85vh] md:min-h-0 overflow-hidden bg-zinc-100/50 dark:bg-zinc-950/50 group">
        <div className={`absolute inset-0 flex items-center justify-center p-4 pr-8 md:p-8 md:pr-12 ${generatedImage && !isGenerating ? 'pb-40 md:pb-32' : ''}`}>
          <AnimatePresence mode="wait">
            {error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-2xl max-w-md text-center border border-red-200 dark:border-red-900/50"
              >
                <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Oops! Something went wrong</h3>
                <p className="text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">{error}</p>
              </motion.div>
            ) : faceValidationWarning ? (
              <motion.div 
                key="warning"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-2xl max-w-md text-center border border-zinc-200 dark:border-zinc-800"
              >
                <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Image Quality Check</h3>
                <p className="text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">{faceValidationWarning}</p>
                <div className="flex gap-3 justify-center">
                  <button 
                    onClick={onCancelGeneration}
                    className="px-5 py-2.5 rounded-full font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={onContinueGeneration}
                    className="px-5 py-2.5 rounded-full font-medium text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/20"
                  >
                    Continue Anyway
                  </button>
                </div>
              </motion.div>
            ) : isGenerating ? (
              <motion.div 
                key="generating"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center text-center p-8"
              >
                <div className="relative w-32 h-32 mb-8">
                  <motion.div 
                    className="absolute inset-0 border-4 border-zinc-100 dark:border-zinc-800 rounded-full" 
                  />
                  <motion.div 
                    className="absolute inset-0 border-4 border-t-zinc-900 dark:border-t-zinc-100 rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.div 
                    className="absolute inset-0 m-auto w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Sparkles className="w-8 h-8 text-zinc-400 dark:text-zinc-500" />
                  </motion.div>
                </div>
                <h3 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3 tracking-tight">Creating Magic</h3>
                <p className="text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto leading-relaxed">{loadingMessage}</p>
              </motion.div>
            ) : displayImage && originalImage ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full h-full flex items-center justify-center p-4"
              >
                {comparisonMode === 'slider' ? (
                  <div className="relative w-full h-full max-w-5xl shadow-2xl rounded-2xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50">
                    <BeforeAfterSlider originalImage={originalImage} generatedImage={displayImage} />
                  </div>
                ) : comparisonMode === 'inpaint' ? (
                  <div className="relative w-full h-full max-w-5xl shadow-2xl rounded-2xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50">
                     <InpaintCanvas 
                      key={clearMaskKey}
                      image={displayImage} 
                      onMaskChange={setMaskDataUrl} 
                      brushSize={brushSize} 
                      showMask={showMask}
                    />
                  </div>
                ) : (
                  <div className="flex w-full h-full gap-4 max-w-7xl items-center justify-center">
                    <div className="relative flex-1 h-full rounded-2xl overflow-hidden shadow-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-900/5">
                      <Image
                        src={originalImage.url}
                        alt="Original"
                        fill
                        className="object-contain"
                        unoptimized
                      />
                      <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium">Original</div>
                    </div>
                    <div className="relative flex-1 h-full rounded-2xl overflow-hidden shadow-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-900/5">
                      <Image
                        src={displayImage.url}
                        alt="Generated"
                        fill
                        className="object-contain"
                        unoptimized
                      />
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md text-zinc-900 px-3 py-1 rounded-full text-xs font-medium">
                        {isComparing ? 'Original Generation' : 'Generated'}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600"
              >
                <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-900 rounded-3xl flex items-center justify-center mb-6 border border-zinc-200 dark:border-zinc-800 border-dashed">
                  <ImageIcon className="w-10 h-10 opacity-50" />
                </div>
                <p className="text-lg font-medium text-zinc-500 dark:text-zinc-500">Ready to Create</p>
                <p className="text-sm mt-2 max-w-xs text-center opacity-70">Upload a photo and configure your style to generate a professional headshot.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Floating AI Command Palette */}
      {generatedImage && !isGenerating && (
        <CommandPalette 
          generatedImage={generatedImage}
          isGenerating={isGenerating}
          activeHistoryItem={activeHistoryItem}
          onSelectHistoryState={onSelectHistoryState}
          undoEdit={undoEdit}
          redoEdit={redoEdit}
          canUndo={canUndo}
          canRedo={canRedo}
          setIsComparing={setIsComparing}
          comparisonMode={comparisonMode}
          setComparisonMode={setComparisonMode}
          setMaskDataUrl={setMaskDataUrl}
          maskDataUrl={maskDataUrl}
          isEditing={isEditing}
          brushSize={brushSize}
          setBrushSize={setBrushSize}
          showMask={showMask}
          setShowMask={setShowMask}
          setClearMaskKey={setClearMaskKey}
          editPrompt={editPrompt}
          setEditPrompt={setEditPrompt}
          handleEditSubmit={handleEditSubmit}
          enhancePrompt={enhancePrompt}
          isEnhancingPrompt={isEnhancingPrompt}
          upscaleHeadshot={upscaleHeadshot}
          handleDownload={handleDownload}
          setIsExportModalOpen={setIsExportModalOpen}
        />
      )}

      <AnimatePresence>
        {isExportModalOpen && generatedImage && (
          <SocialExportModal 
            image={generatedImage} 
            onClose={() => setIsExportModalOpen(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
