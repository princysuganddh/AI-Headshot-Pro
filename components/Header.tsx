import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Key, X, Moon, Sun, Settings2, Languages } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useLanguage } from './LanguageContext';
import { useApiKey } from '@/hooks/useApiKey';
import { useUiStore } from '@/store/useUiStore';

export function Header() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const { apiKey, hasKey, setApiKey, saveApiKey, clearApiKey } = useApiKey();
  const { isApiKeyModalOpen, setIsApiKeyModalOpen } = useUiStore();
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectKey = async () => {
    // @ts-ignore
    if (typeof window !== 'undefined' && window.aistudio) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
    } else {
      setIsApiKeyModalOpen(true);
    }
  };

  const isAiStudio = typeof window !== 'undefined' && (window as any).aistudio;

  const saveKey = () => {
    saveApiKey(apiKey);
    setIsApiKeyModalOpen(false);
  };

  return (
    <header className="flex items-center justify-between py-4 px-6 mb-6 border-b border-zinc-100 dark:border-zinc-800/50 md:border-none">
      <div className="flex items-center gap-3">
        <div className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 p-2 rounded-xl">
          <Camera className="w-5 h-5" />
        </div>
        <h1 className="font-semibold text-lg tracking-tight text-zinc-900 dark:text-zinc-100">
          {t('appName')}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {mounted && (
          <>
            <button
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="px-3 py-1.5 text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2"
              title={t('language')}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'العربية' : 'English'}</span>
            </button>
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
              title={t('toggleTheme')}
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </>
        )}
        <button 
          onClick={handleSelectKey}
          className={`p-2 transition-colors ${hasKey ? 'text-emerald-500 dark:text-emerald-400' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'}`}
          title={t('apiKeySettings')}
        >
          {mounted && isAiStudio ? <Key className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {isApiKeyModalOpen && !isAiStudio && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{t('apiConfig')}</h3>
                <button onClick={() => setIsApiKeyModalOpen(false)} className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
                {t('apiKeyDesc')}
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block mt-2 text-zinc-900 dark:text-zinc-100 font-medium underline underline-offset-2 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                >
                  {t('getApiKeyHere')}
                </a>
              </p>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={hasKey ? "••••••••••••••••" : "AIzaSy..."}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm mb-6 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none"
              />
              <div className="flex justify-end gap-2">
                <button 
                  onClick={() => {
                    clearApiKey();
                    setIsApiKeyModalOpen(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  {t('clear')}
                </button>
                <button 
                  onClick={saveKey}
                  className="px-4 py-1.5 text-xs font-medium text-white dark:text-zinc-900 bg-zinc-900 dark:bg-zinc-100 rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-200"
                >
                  {t('save')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
