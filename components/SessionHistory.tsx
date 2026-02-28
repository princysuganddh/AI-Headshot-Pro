import Image from 'next/image';
import { motion } from 'motion/react';
import { HistoryItem } from '@/lib/types';
import { STYLES } from '@/lib/constants';
import { useLanguage } from './LanguageContext';

interface SessionHistoryProps {
  history: HistoryItem[];
  activeHistoryId: string | null;
  onSelect: (id: string) => void;
}

export function SessionHistory({ history, activeHistoryId, onSelect }: SessionHistoryProps) {
  const { t } = useLanguage();
  if (history.length === 0) return null;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-100 dark:border-zinc-800/50">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{t('recentGenerations')}</h3>
      </div>
      <div className="flex gap-3 overflow-x-auto p-3 snap-x scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
        {history.map((item) => {
          const styleName = STYLES.find(s => s.id === item.styleId)?.name || 'Custom';
          const isActive = item.id === activeHistoryId;
          
          return (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => onSelect(item.id)}
              className={`relative shrink-0 snap-start group rounded-xl overflow-hidden transition-all duration-200 ${
                isActive 
                  ? 'ring-2 ring-zinc-900 dark:ring-zinc-100 ring-offset-1 dark:ring-offset-zinc-900' 
                  : 'ring-1 ring-zinc-200 dark:ring-zinc-800 hover:ring-zinc-400 dark:hover:ring-zinc-600 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="w-16 h-20 sm:w-20 sm:h-24 relative">
                <Image
                  src={`data:${item.generatedImage.mimeType};base64,${item.generatedImage.data}`}
                  alt={`Generated ${styleName}`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
