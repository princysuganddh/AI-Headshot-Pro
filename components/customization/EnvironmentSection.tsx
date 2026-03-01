import { ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { BACKGROUND_OPTIONS } from '@/lib/constants';
import { SectionHeader, SelectWithCustom } from './SharedComponents';

export function EnvironmentSection({ isOpen, onToggle }: { isOpen: boolean, onToggle: (id: string) => void }) {
  const { t } = useLanguage();
  const store = useCustomizationStore();

  return (
    <div>
      <SectionHeader id="environment" title={t('environmentLighting')} icon={ImageIcon} isOpen={isOpen} onToggle={onToggle} />
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-4 border-t border-zinc-100 dark:border-zinc-800/50">
              <SelectWithCustom
                label={t('background')}
                options={BACKGROUND_OPTIONS}
                selectedValue={store.selectedBackground}
                onSelectChange={(val: string) => store.setField('selectedBackground', val)}
                customValue={store.customBackgroundText}
                onCustomChange={(val: string) => store.setField('customBackgroundText', val)}
                description={BACKGROUND_OPTIONS.find(b => b.id === store.selectedBackground)?.description}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{t('backgroundBlur')}</label>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">{store.backgroundBlur}%</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="100"
                    value={store.backgroundBlur}
                    onChange={(e) => store.setField('backgroundBlur', Number(e.target.value))}
                    className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
                    <span>{t('sharp')}</span>
                    <span>{t('blurry')}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{t('lightingWarmth')}</label>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">{store.lightingWarmth > 0 ? '+' : ''}{store.lightingWarmth}</span>
                  </div>
                  <input 
                    type="range"
                    min="-50"
                    max="50"
                    value={store.lightingWarmth}
                    onChange={(e) => store.setField('lightingWarmth', Number(e.target.value))}
                    className="w-full h-1.5 bg-gradient-to-r from-blue-200 dark:from-blue-900 via-zinc-200 dark:via-zinc-700 to-amber-200 dark:to-amber-900 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
                    <span>{t('cool')}</span>
                    <span>{t('warm')}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
