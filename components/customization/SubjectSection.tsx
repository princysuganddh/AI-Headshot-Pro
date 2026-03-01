import { User, Palette, Scissors, Glasses, Camera, Settings2, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { ATTIRE_OPTIONS, COLOR_OPTIONS, HAIRSTYLE_OPTIONS, EYEWEAR_OPTIONS, POSE_OPTIONS } from '@/lib/constants';
import { SectionHeader, SelectWithCustom } from './SharedComponents';

export function SubjectSection({ isOpen, onToggle }: { isOpen: boolean, onToggle: (id: string) => void }) {
  const { t } = useLanguage();
  const store = useCustomizationStore();

  return (
    <div>
      <SectionHeader id="subject" title={t('subjectDetails')} icon={User} isOpen={isOpen} onToggle={onToggle} />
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SelectWithCustom
                  label={t('attire')}
                  icon={Palette}
                  options={ATTIRE_OPTIONS}
                  selectedValue={store.selectedAttire}
                  onSelectChange={(val: string) => store.setField('selectedAttire', val)}
                  customValue={store.customAttireText}
                  onCustomChange={(val: string) => store.setField('customAttireText', val)}
                />

                <SelectWithCustom
                  label={t('colorPalette')}
                  icon={Palette}
                  options={COLOR_OPTIONS}
                  selectedValue={store.selectedColor}
                  onSelectChange={(val: string) => store.setField('selectedColor', val)}
                  customValue={store.customColorText}
                  onCustomChange={(val: string) => store.setField('customColorText', val)}
                />

                <SelectWithCustom
                  label={t('hairstyle')}
                  icon={Scissors}
                  options={HAIRSTYLE_OPTIONS}
                  selectedValue={store.selectedHairstyle}
                  onSelectChange={(val: string) => store.setField('selectedHairstyle', val)}
                  customValue={store.customHairstyleText}
                  onCustomChange={(val: string) => store.setField('customHairstyleText', val)}
                />

                <SelectWithCustom
                  label={t('eyewear')}
                  icon={Glasses}
                  options={EYEWEAR_OPTIONS}
                  selectedValue={store.selectedEyewear}
                  onSelectChange={(val: string) => store.setField('selectedEyewear', val)}
                  customValue={store.customEyewearText}
                  onCustomChange={(val: string) => store.setField('customEyewearText', val)}
                />

                <div className="sm:col-span-2">
                  <SelectWithCustom
                    label={t('pose')}
                    icon={Camera}
                    options={POSE_OPTIONS}
                    selectedValue={store.selectedPose}
                    onSelectChange={(val: string) => store.setField('selectedPose', val)}
                    customValue={store.customPoseText}
                    onCustomChange={(val: string) => store.setField('customPoseText', val)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Settings2 className="w-3 h-3" />
                  {t('appearanceHints')}
                </label>
                <input 
                  type="text"
                  value={store.appearanceHints}
                  onChange={(e) => store.setField('appearanceHints', e.target.value)}
                  placeholder="e.g., 30s, female, glasses..."
                  className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                    <Smile className="w-3 h-3" />
                    {t('expression')}
                  </label>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={store.expressionIntensity}
                  onChange={(e) => store.setField('expressionIntensity', Number(e.target.value))}
                  className="w-full h-1.5 bg-gradient-to-r from-zinc-300 dark:from-zinc-700 via-zinc-200 dark:via-zinc-600 to-amber-200 dark:to-amber-500 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
                  <span>{t('serious')}</span>
                  <span>{t('subtle')}</span>
                  <span>{t('bigSmile')}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
