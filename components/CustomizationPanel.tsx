import { useState } from 'react';
import { Settings2 } from 'lucide-react';
import { useLanguage } from './LanguageContext';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { TeamModeBanner } from './customization/TeamModeBanner';
import { WardrobeSection } from './customization/WardrobeSection';
import { LightingSection } from './customization/LightingSection';
import { RetouchingSection } from './customization/RetouchingSection';
import { RealismSection } from './customization/RealismSection';
import { ReferenceSection } from './customization/ReferenceSection';
import { SubjectSection } from './customization/SubjectSection';
import { EnvironmentSection } from './customization/EnvironmentSection';
import { SettingsSection } from './customization/SettingsSection';

export function CustomizationPanel() {
  const { t } = useLanguage();
  const store = useCustomizationStore();
  const [openSection, setOpenSection] = useState<string | null>('subject');

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 mt-8">
      <TeamModeBanner />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
          <Settings2 className="w-4 h-4" />
          3. {t('styleSettings')}
        </h2>
        <button 
          onClick={store.resetCustomization}
          disabled={store.isTeamMode}
          className="text-[10px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 px-2 py-1 rounded-md transition-colors disabled:opacity-30"
        >
          {t('resetAll')}
        </button>
      </div>
      
      <div className={`border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900/50 shadow-sm transition-opacity ${store.isTeamMode ? 'opacity-50 pointer-events-none grayscale-[0.5]' : 'opacity-100'}`}>
        
        <WardrobeSection isOpen={openSection === 'wardrobe'} onToggle={toggleSection} />
        <LightingSection isOpen={openSection === 'lighting-studio'} onToggle={toggleSection} />
        <RetouchingSection isOpen={openSection === 'retouching'} onToggle={toggleSection} />
        <RealismSection isOpen={openSection === 'realism'} onToggle={toggleSection} />
        <ReferenceSection isOpen={openSection === 'reference'} onToggle={toggleSection} />
        <SubjectSection isOpen={openSection === 'subject'} onToggle={toggleSection} />
        <EnvironmentSection isOpen={openSection === 'environment'} onToggle={toggleSection} />
        <SettingsSection isOpen={openSection === 'settings'} onToggle={toggleSection} />

      </div>
    </div>
  );
}
