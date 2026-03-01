import { Sparkle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { SectionHeader } from './SharedComponents';

export function RetouchingSection({ isOpen, onToggle }: { isOpen: boolean, onToggle: (id: string) => void }) {
  const { t } = useLanguage();
  const store = useCustomizationStore();

  return (
    <div>
      <SectionHeader id="retouching" title={t('aiRetouching')} icon={Sparkle} isOpen={isOpen} onToggle={onToggle} />
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-6 border-t border-zinc-100 dark:border-zinc-800/50">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('skinSmoothing')}</label>
                  <span className="text-[10px] font-mono text-zinc-400">{store.skinSmoothing}%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={store.skinSmoothing}
                  onChange={(e) => store.setField('skinSmoothing', Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('teethWhitening')}</label>
                  <span className="text-[10px] font-mono text-zinc-400">{store.teethWhitening}%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={store.teethWhitening}
                  onChange={(e) => store.setField('teethWhitening', Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('eyeBrightening')}</label>
                  <span className="text-[10px] font-mono text-zinc-400">{store.eyeBrightening}%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={store.eyeBrightening}
                  onChange={(e) => store.setField('eyeBrightening', Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
