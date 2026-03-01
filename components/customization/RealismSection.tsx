import { Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { SectionHeader } from './SharedComponents';

export function RealismSection({ isOpen, onToggle }: { isOpen: boolean, onToggle: (id: string) => void }) {
  const { t } = useLanguage();
  const store = useCustomizationStore();

  return (
    <div>
      <SectionHeader id="realism" title={t('photographicRealism') || 'Photographic Realism'} icon={Camera} isOpen={isOpen} onToggle={onToggle} />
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
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('filmGrain') || 'Film Grain'}</label>
                  <span className="text-[10px] font-mono text-zinc-400">{store.filmGrain}%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={store.filmGrain}
                  onChange={(e) => store.setField('filmGrain', Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                />
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Adds analog noise and texture for a vintage or documentary aesthetic.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('rawLook') || 'Raw / Unedited Look'}</label>
                  <span className="text-[10px] font-mono text-zinc-400">{store.realismLevel}%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={store.realismLevel}
                  onChange={(e) => store.setField('realismLevel', Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                />
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Higher values explicitly instruct the AI to avoid airbrushing and include natural skin textures and imperfections.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
