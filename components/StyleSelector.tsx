import { CheckCircle2 } from 'lucide-react';
import { STYLES } from '@/lib/constants';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from './LanguageContext';

interface StyleSelectorProps {
  selectedStyle: string;
  setSelectedStyle: (id: string) => void;
  customStyleText: string;
  setCustomStyleText: (text: string) => void;
}

export function StyleSelector({ selectedStyle, setSelectedStyle, customStyleText, setCustomStyleText }: StyleSelectorProps) {
  const { t } = useLanguage();
  return (
    <div className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
        <span>{t('chooseStyle')}</span>
        <span className="text-[10px] font-normal bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full text-zinc-500">
          {STYLES.length} {t('options')}
        </span>
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {STYLES.map((style) => (
          <motion.button
            key={style.id}
            onClick={() => setSelectedStyle(style.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`text-left p-4 rounded-2xl border transition-all relative overflow-hidden group ${
              selectedStyle === style.id 
                ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-md' 
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between mb-1 relative z-10">
              <span className="font-medium text-sm">{style.name}</span>
              {selectedStyle === style.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <CheckCircle2 className="w-4 h-4 text-white dark:text-zinc-900" />
                </motion.div>
              )}
            </div>
            <p className={`text-xs leading-relaxed relative z-10 ${
              selectedStyle === style.id 
                ? 'text-zinc-300 dark:text-zinc-600' 
                : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors'
            }`}>
              {style.description}
            </p>
            {selectedStyle === style.id && (
              <motion.div 
                layoutId="active-glow"
                className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none"
              />
            )}
          </motion.button>
        ))}
      </div>
      
      <AnimatePresence>
        {selectedStyle === 'custom' && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            <input
              type="text"
              value={customStyleText}
              onChange={(e) => setCustomStyleText(e.target.value)}
              placeholder={t('editPromptPlaceholder')}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
