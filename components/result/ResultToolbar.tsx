import { SlidersHorizontal, Columns, Eraser, ImageIcon } from 'lucide-react';

interface ResultToolbarProps {
  comparisonMode: 'slider' | 'side-by-side' | 'inpaint';
  setComparisonMode: (mode: 'slider' | 'side-by-side' | 'inpaint') => void;
  removeBackground: () => void;
}

export function ResultToolbar({ comparisonMode, setComparisonMode, removeBackground }: ResultToolbarProps) {
  return (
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
  );
}
