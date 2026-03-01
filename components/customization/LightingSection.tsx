import { Zap, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { LIGHTING_PRESETS } from '@/lib/constants';
import { SectionHeader, SelectWithCustom } from './SharedComponents';

export function LightingSection({ isOpen, onToggle }: { isOpen: boolean, onToggle: (id: string) => void }) {
  const { t } = useLanguage();
  const store = useCustomizationStore();

  return (
    <div>
      <SectionHeader id="lighting-studio" title={t('lightingStudio')} icon={Zap} isOpen={isOpen} onToggle={onToggle} />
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
              <SelectWithCustom
                label={t('lightingPreset')}
                icon={Sun}
                options={LIGHTING_PRESETS}
                selectedValue={store.selectedLighting}
                onSelectChange={(val: string) => store.setField('selectedLighting', val)}
                customValue={store.customLightingText}
                onCustomChange={(val: string) => store.setField('customLightingText', val)}
                description={LIGHTING_PRESETS.find(l => l.id === store.selectedLighting)?.description}
              />

              <div className="space-y-3">
                <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('lightDirection')}</label>
                <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
                  {(['left', 'center', 'right'] as const).map((dir) => (
                    <button
                      key={dir}
                      onClick={() => store.setField('lightingDirection', dir)}
                      className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
                        store.lightingDirection === dir 
                          ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm' 
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                      }`}
                    >
                      {t(dir as any)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visual Studio Representation */}
              <div className="relative w-full aspect-[2/1] bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center">
                {/* The "Subject" */}
                <div className="w-12 h-12 rounded-full bg-zinc-800 border-2 border-zinc-700 relative z-10 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/10 to-transparent" />
                </div>
                
                {/* The "Light" */}
                <motion.div 
                  animate={{ 
                    x: store.lightingDirection === 'left' ? -60 : store.lightingDirection === 'right' ? 60 : 0,
                    y: store.lightingDirection === 'center' ? -30 : -10
                  }}
                  className="absolute w-8 h-8 rounded-full bg-amber-200 shadow-[0_0_30px_rgba(251,191,36,0.6)] flex items-center justify-center"
                >
                  <Sun className="w-4 h-4 text-amber-600" />
                </motion.div>

                {/* Light Beam */}
                <motion.div 
                  animate={{ 
                    rotate: store.lightingDirection === 'left' ? 45 : store.lightingDirection === 'right' ? -45 : 0,
                    x: store.lightingDirection === 'left' ? -30 : store.lightingDirection === 'right' ? 30 : 0,
                    opacity: 0.3
                  }}
                  className="absolute w-24 h-40 bg-gradient-to-t from-amber-200/40 to-transparent blur-xl origin-bottom"
                  style={{ bottom: '40%' }}
                />

                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] text-zinc-500 uppercase tracking-widest font-bold">
                  {t('studioTopView')}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
