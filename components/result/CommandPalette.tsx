import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Undo2, Redo2, Eye, Eraser, Sparkles, Loader2, ArrowRight, Zap, Download, Share2 } from 'lucide-react';
import { HistoryItem, ImageState } from '@/lib/types';

const SUGGESTED_ACTIONS = [
  { icon: "👔", text: "Change outfit", prompt: "Change outfit to a professional navy blue suit", mode: "inpaint" },
  { icon: "🌄", text: "Office Background", prompt: "Replace background with a modern, blurred office environment", mode: "global" },
  { icon: "✨", text: "Cinematic Lighting", prompt: "Add cinematic lighting with warm rim light", mode: "global" },
  { icon: "😊", text: "Subtle Smile", prompt: "Add a subtle, natural smile", mode: "global" },
];

interface CommandPaletteProps {
  generatedImage: ImageState;
  isGenerating: boolean;
  activeHistoryItem?: HistoryItem;
  onSelectHistoryState?: (index: number) => void;
  undoEdit: () => void;
  redoEdit: () => void;
  canUndo: boolean;
  canRedo: boolean;
  setIsComparing: (isComparing: boolean) => void;
  comparisonMode: 'slider' | 'side-by-side' | 'inpaint';
  setComparisonMode: (mode: 'slider' | 'side-by-side' | 'inpaint' | ((prev: 'slider' | 'side-by-side' | 'inpaint') => 'slider' | 'side-by-side' | 'inpaint')) => void;
  setMaskDataUrl: (url: string | null) => void;
  maskDataUrl: string | null;
  isEditing: boolean;
  brushSize: number;
  setBrushSize: (size: number) => void;
  showMask: boolean;
  setShowMask: (show: boolean) => void;
  setClearMaskKey: (updater: (prev: number) => number) => void;
  editPrompt: string;
  setEditPrompt: (prompt: string) => void;
  handleEditSubmit: (overridePrompt?: string) => void;
  enhancePrompt: () => void;
  isEnhancingPrompt: boolean;
  upscaleHeadshot: (resolution: '2K' | '4K') => void;
  handleDownload: () => void;
  setIsExportModalOpen: (isOpen: boolean) => void;
}

export function CommandPalette({
  generatedImage,
  isGenerating,
  activeHistoryItem,
  onSelectHistoryState,
  undoEdit,
  redoEdit,
  canUndo,
  canRedo,
  setIsComparing,
  comparisonMode,
  setComparisonMode,
  setMaskDataUrl,
  maskDataUrl,
  isEditing,
  brushSize,
  setBrushSize,
  showMask,
  setShowMask,
  setClearMaskKey,
  editPrompt,
  setEditPrompt,
  handleEditSubmit,
  enhancePrompt,
  isEnhancingPrompt,
  upscaleHeadshot,
  handleDownload,
  setIsExportModalOpen,
}: CommandPaletteProps) {
  if (!generatedImage || isGenerating) return null;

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

  return (
    <div className="w-full px-4 pb-6 absolute bottom-4 left-0 md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:w-[95%] max-w-3xl z-30 shrink-0">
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
                  src={img.url} 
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
                setComparisonMode((prev: 'slider' | 'side-by-side' | 'inpaint') => prev === 'inpaint' ? 'slider' : 'inpaint');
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
  );
}
