import { Users, Unlock, Lock, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { LIGHTING_PRESETS, BACKGROUND_OPTIONS, ATTIRE_OPTIONS } from '@/lib/constants';

export function TeamModeBanner() {
  const { t } = useLanguage();
  const store = useCustomizationStore();

  return (
    <div className={`mb-6 p-4 rounded-2xl border transition-all ${
      store.isTeamMode 
        ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800/50' 
        : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${store.isTeamMode ? 'bg-emerald-500 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t('teamConsistency')}</h3>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-medium">{t('corporateEngine')}</p>
          </div>
        </div>
        {store.isTeamMode ? (
          <button 
            onClick={store.unlockTeamStyle}
            className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <Unlock className="w-3 h-3" />
            {t('unlockStyle')}
          </button>
        ) : (
          <button 
            onClick={store.lockTeamStyle}
            className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 hover:underline flex items-center gap-1"
          >
            <Lock className="w-3 h-3" />
            {t('lockStyle')}
          </button>
        )}
      </div>
      
      {store.isTeamMode ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-100/50 dark:bg-emerald-900/30 px-3 py-2 rounded-xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t('styleLocked')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-[10px] rounded-md text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              {LIGHTING_PRESETS.find(l => l.id === store.teamStyleConfig?.selectedLighting)?.name}
            </span>
            <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-[10px] rounded-md text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              {BACKGROUND_OPTIONS.find(b => b.id === store.teamStyleConfig?.selectedBackground)?.name}
            </span>
            <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-[10px] rounded-md text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              {ATTIRE_OPTIONS.find(a => a.id === store.teamStyleConfig?.selectedAttire)?.name}
            </span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {t('teamConsistencyDesc')}
        </p>
      )}
    </div>
  );
}
