import { Shirt, Upload, X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { useLanguage } from '../LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { SectionHeader } from './SharedComponents';

export function WardrobeSection({ isOpen, onToggle }: { isOpen: boolean, onToggle: (id: string) => void }) {
  const { t } = useLanguage();
  const store = useCustomizationStore();

  const handleWardrobeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      store.setField('wardrobeImage', {
        data: base64,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <SectionHeader id="wardrobe" title={t('virtualWardrobe')} icon={Shirt} isOpen={isOpen} onToggle={onToggle} />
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
              <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-xl p-3 border border-zinc-200 dark:border-zinc-800">
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-3 leading-relaxed">
                  {t('wardrobeDesc')}
                </p>
                
                {!store.wardrobeImage ? (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-6 h-6 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 mb-2" />
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('uploadOutfit')}</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleWardrobeUpload} />
                  </label>
                ) : (
                  <div className="relative group rounded-xl overflow-hidden aspect-square max-w-[160px] mx-auto border border-zinc-200 dark:border-zinc-800">
                    <Image
                      src={`data:${store.wardrobeImage.mimeType};base64,${store.wardrobeImage.data}`} 
                      alt="Wardrobe Reference" 
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <button 
                      onClick={() => store.setField('wardrobeImage', null)}
                      className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="absolute bottom-0 inset-x-0 bg-black/50 backdrop-blur-sm py-1.5 px-2">
                      <p className="text-[10px] text-white font-medium text-center">{t('outfitLocked')}</p>
                    </div>
                  </div>
                )}
              </div>

              {store.wardrobeImage && (
                <div className="flex items-center gap-2 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-2 rounded-lg border border-amber-100 dark:border-amber-800/50">
                  <Zap className="w-3 h-3 shrink-0" />
                  <span>{t('outfitOverride')}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
