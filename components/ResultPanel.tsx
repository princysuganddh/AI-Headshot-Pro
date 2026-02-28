import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, Loader2, Download, Sparkles, ArrowRight, Maximize, Zap, AlertTriangle, Undo2, Redo2, Columns, SlidersHorizontal, Eraser, Share2, History, Eye } from 'lucide-react';
import { ImageData, HistoryItem } from '@/lib/types';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import { InpaintCanvas } from '@/components/InpaintCanvas';
import { SocialExportModal } from '@/components/SocialExportModal';

interface ResultPanelProps {
  error: string | null;
  isGenerating: boolean;
  loadingMessage: string;
  faceValidationWarning: string | null;
  onContinueGeneration: () => void;
  onCancelGeneration: () => void;
  originalImage: ImageData | null;
  generatedImage: ImageData | null;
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

const SUGGESTED_ACTIONS = [
  { icon: "👔", text: "Change outfit", prompt: "Change outfit to a professional navy blue suit", mode: "inpaint" },
  { icon: "🌄", text: "Office Background", prompt: "Replace background with a modern, blurred office environment", mode: "global" },
  { icon: "✨", text: "Cinematic Lighting", prompt: "Add cinematic lighting with warm rim light", mode: "global" },
  { icon: "😊", text: "Subtle Smile", prompt: "Add a subtle, natural smile", mode: "global" },
];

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

  const handleActionClick = (action: typeof SUGGESTED_ACTIONS[0]) => {
    setEditPrompt(action.prompt);
    if (action.mode === 'inpaint') {
      setComparisonMode('inpaint');
    } else {
      if (comparisonMode === 'inpaint') {
        setComparisonMode('slider');
      }
    }
  };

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
    <div className="flex flex-col h-full w-full relative">
      {/* Top Toolbar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md p-1.5 rounded-full shadow-lg border border-zinc-200 dark:border-zinc-800 transition-all opacity-100 md:opacity-0 md:hover:opacity-100 md:group-hover:opacity-100">
        <button
          onClick={() => setComparisonMode('slider')}
          className={`p-2 rounded-full transition-colors ${comparisonMode === 'slider' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
          title="Slider View"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
        <button
          onClick={() => setComparisonMode('side-by-side')}
          className={`p-2 rounded-full transition-colors ${comparisonMode === 'side-by-side' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
          title="Side-by-Side View"
        >
          <Columns className="w-4 h-4" />
        </button>
        <button
          onClick={() => setComparisonMode('inpaint')}
          className={`p-2 rounded-full transition-colors ${comparisonMode === 'inpaint' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
          title="Magic Eraser"
        >
          <Eraser className="w-4 h-4" />
        </button>
        <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-800 mx-1" />
        <button
          onClick={removeBackground}
          className="p-2 rounded-full transition-colors text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          title="Remove Background"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Main Stage Area */}
      <div className="flex-1 relative w-full h-full flex items-center justify-center p-4 md:p-8 overflow-hidden bg-zinc-100/50 dark:bg-zinc-950/50 group">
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
                      src={`data:${originalImage.mimeType};base64,${originalImage.data}`}
                      alt="Original"
                      fill
                      className="object-contain"
                      unoptimized
                    />
                    <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium">Original</div>
                  </div>
                  <div className="relative flex-1 h-full rounded-2xl overflow-hidden shadow-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-900/5">
                    <Image
                      src={`data:${displayImage.mimeType};base64,${displayImage.data}`}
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

      {/* Floating AI Command Palette */}
      {generatedImage && !isGenerating && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-3xl z-30">
          <div className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl shadow-2xl p-4 flex flex-col gap-4">
            
            {/* History Strip (if edits exist) */}
            {activeHistoryItem && activeHistoryItem.editStack.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 border-b border-zinc-100 dark:border-zinc-800/50 mb-2">
                {activeHistoryItem.editStack.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSelectHistoryState?.(idx)}
                    className={`relative w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${idx === activeHistoryItem.editIndex ? 'border-amber-500 scale-105' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <Image
                      src={`data:${img.mimeType};base64,${img.data}`} 
                      alt={`Edit ${idx}`} 
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    {idx === 0 && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-[8px] text-white text-center py-0.5">Orig</div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Top Row: Suggestions & Tools */}
            <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar pb-1">
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-full p-1 shrink-0">
                  <button onClick={undoEdit} disabled={!canUndo} className="p-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-full transition-colors disabled:opacity-30">
                    <Undo2 className="w-4 h-4" />
                  </button>
                  <button onClick={redoEdit} disabled={!canRedo} className="p-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-full transition-colors disabled:opacity-30">
                    <Redo2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Hold to Compare Button */}
                <button
                  onMouseDown={() => setIsComparing(true)}
                  onMouseUp={() => setIsComparing(false)}
                  onMouseLeave={() => setIsComparing(false)}
                  onTouchStart={() => setIsComparing(true)}
                  onTouchEnd={() => setIsComparing(false)}
                  className="p-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full transition-colors text-zinc-700 dark:text-zinc-300"
                  title="Hold to Compare with Original"
                >
                  <Eye className="w-4 h-4" />
                </button>

                <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 shrink-0" />
                <button
                  onClick={() => {
                    setComparisonMode(prev => prev === 'inpaint' ? 'slider' : 'inpaint');
                    if (comparisonMode !== 'inpaint') {
                      setMaskDataUrl(null);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-full transition-colors shrink-0 flex items-center gap-1.5 text-xs font-medium ${comparisonMode === 'inpaint' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}
                  title="Select area to edit"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  {comparisonMode === 'inpaint' ? 'Cancel Selection' : 'Select Area'}
                </button>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mask-edges">
                {SUGGESTED_ACTIONS.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleActionClick(action)}
                    disabled={isEditing}
                    className="whitespace-nowrap px-3 py-1.5 text-xs font-medium bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-full border border-zinc-200 dark:border-zinc-700 transition-colors shrink-0 flex items-center gap-1.5"
                  >
                    <span>{action.icon}</span>
                    {action.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Inpaint Controls (if active) */}
            <AnimatePresence>
              {comparisonMode === 'inpaint' && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="flex items-center gap-3 px-3 py-2 bg-amber-50 dark:bg-amber-900/10 rounded-2xl border border-amber-100 dark:border-amber-900/30"
                >
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-500 shrink-0">Brush Size</span>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="flex-1 h-1.5 bg-amber-200 dark:bg-amber-800 rounded-lg appearance-none cursor-pointer accent-amber-600 dark:accent-amber-500"
                  />
                  <span className="text-xs font-mono text-amber-700 dark:text-amber-500 w-8 text-right">{brushSize}px</span>
                  <div className="w-px h-4 bg-amber-200 dark:bg-amber-800 mx-1" />
                  
                  <button
                    onClick={() => setShowMask(!showMask)}
                    className={`text-xs font-medium transition-colors shrink-0 ${showMask ? 'text-amber-700 dark:text-amber-500' : 'text-zinc-400 dark:text-zinc-500'}`}
                  >
                    {showMask ? 'Hide Mask' : 'Show Mask'}
                  </button>
                  
                  <div className="w-px h-4 bg-amber-200 dark:bg-amber-800 mx-1" />
                  <button
                    onClick={() => {
                      setClearMaskKey(prev => prev + 1);
                      setMaskDataUrl(null);
                    }}
                    className="text-xs font-medium text-amber-700 dark:text-amber-500 hover:text-amber-900 dark:hover:text-amber-300 transition-colors shrink-0"
                  >
                    Clear Mask
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Row: Prompt Input & Export */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleEditSubmit()}
                  placeholder={comparisonMode === 'inpaint' ? "What should happen in the selected area? (or leave empty for AI to decide)" : "Tell the AI what to change..."}
                  className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-2xl pl-5 pr-24 py-3.5 text-sm focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 shadow-inner"
                />
                <div className="absolute right-1.5 top-1.5 flex items-center gap-1">
                  <button
                    onClick={enhancePrompt}
                    disabled={!editPrompt.trim() || isEditing || isEnhancingPrompt}
                    className="p-2 text-zinc-400 hover:text-amber-500 dark:hover:text-amber-400 transition-colors disabled:opacity-30"
                    title="Enhance prompt with AI"
                  >
                    {isEnhancingPrompt ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={() => handleEditSubmit()}
                    disabled={isEditing || (comparisonMode === 'inpaint' ? !maskDataUrl : !editPrompt.trim())}
                    className="p-2 bg-zinc-900 dark:bg-zinc-100 rounded-xl text-white dark:text-zinc-900 hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-md"
                  >
                    {isEditing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                onClick={() => upscaleHeadshot('4K')}
                disabled={isEditing}
                className="bg-amber-500 text-white px-5 py-3.5 rounded-2xl text-sm font-medium hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/20 shrink-0 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Upscale to 4K Resolution"
              >
                <Zap className="w-4 h-4" />
                <span className="hidden sm:inline">Upscale</span>
              </button>
              <button
                onClick={handleDownload}
                className="bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 px-5 py-3.5 rounded-2xl text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors shadow-lg shadow-zinc-900/10 shrink-0 flex items-center gap-2"
                title="Download Original"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </button>
              <button 
                onClick={() => setIsExportModalOpen(true)}
                className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-5 py-3.5 rounded-2xl text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-lg shadow-zinc-900/10 shrink-0 flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>
        </div>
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
