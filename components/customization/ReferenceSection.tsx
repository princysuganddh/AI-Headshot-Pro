import { Palette, Upload, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { useLanguage } from '../LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { SectionHeader } from './SharedComponents';

export function ReferenceSection({ isOpen, onToggle }: { isOpen: boolean, onToggle: (id: string) => void }) {
  const { t } = useLanguage();
  const store = useCustomizationStore();

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      store.setField('referenceImage', {
        data: base64,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <SectionHeader id="reference" title={t('styleReference')} icon={Palette} isOpen={isOpen} onToggle={onToggle} />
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
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {t('referenceDesc')}
              </p>
              
              {store.referenceImage ? (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 group">
                  <Image
                    src={`data:${store.referenceImage.mimeType};base64,${store.referenceImage.data}`} 
                    alt="Style Reference" 
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      onClick={() => store.setField('referenceImage', null)}
                      className="bg-white/90 text-red-500 p-2 rounded-full hover:bg-white hover:scale-110 transition-all shadow-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReferenceUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="w-full border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-zinc-400 group-hover:border-zinc-400 dark:group-hover:border-zinc-500 group-hover:bg-zinc-50 dark:group-hover:bg-zinc-800/50 transition-all">
                    <Upload className="w-5 h-5 mb-1" />
                    <span className="text-xs font-medium">{t('clickToUploadRef')}</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
