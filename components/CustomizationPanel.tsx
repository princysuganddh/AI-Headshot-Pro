import { useState } from 'react';
import Image from 'next/image';
import { ChevronDown, ChevronUp, Settings2, User, Image as ImageIcon, Sliders, Palette, Upload, X, Smile, Scissors, Glasses, Camera, Sparkle, Sun, Zap, Users, Lock, Unlock, CheckCircle2, Shirt } from 'lucide-react';
import { ATTIRE_OPTIONS, COLOR_OPTIONS, ASPECT_RATIOS, BACKGROUND_OPTIONS, EYEWEAR_OPTIONS, HAIRSTYLE_OPTIONS, POSE_OPTIONS, LIGHTING_PRESETS } from '@/lib/constants';
import { motion, AnimatePresence } from 'motion/react';
import { ImageData } from '@/lib/types';
import { useLanguage } from './LanguageContext';

interface CustomizationPanelProps {
  selectedAttire: string;
  setSelectedAttire: (id: string) => void;
  customAttireText: string;
  setCustomAttireText: (text: string) => void;
  selectedColor: string;
  setSelectedColor: (id: string) => void;
  customColorText: string;
  setCustomColorText: (text: string) => void;
  selectedBackground: string;
  setSelectedBackground: (id: string) => void;
  customBackgroundText: string;
  setCustomBackgroundText: (text: string) => void;
  selectedRatio: string;
  setSelectedRatio: (id: string) => void;
  selectedEyewear: string;
  setSelectedEyewear: (id: string) => void;
  customEyewearText: string;
  setCustomEyewearText: (text: string) => void;
  selectedHairstyle: string;
  setSelectedHairstyle: (id: string) => void;
  customHairstyleText: string;
  setCustomHairstyleText: (text: string) => void;
  selectedPose: string;
  setSelectedPose: (id: string) => void;
  customPoseText: string;
  setCustomPoseText: (text: string) => void;
  selectedLighting: string;
  setSelectedLighting: (id: string) => void;
  customLightingText: string;
  setCustomLightingText: (text: string) => void;
  lightingDirection: 'left' | 'center' | 'right';
  setLightingDirection: (dir: 'left' | 'center' | 'right') => void;
  appearanceHints: string;
  setAppearanceHints: (hints: string) => void;
  backgroundBlur: number;
  setBackgroundBlur: (val: number) => void;
  lightingWarmth: number;
  setLightingWarmth: (val: number) => void;
  expressionIntensity: number;
  setExpressionIntensity: (val: number) => void;
  skinSmoothing: number;
  setSkinSmoothing: (val: number) => void;
  teethWhitening: number;
  setTeethWhitening: (val: number) => void;
  eyeBrightening: number;
  setEyeBrightening: (val: number) => void;
  filmGrain: number;
  setFilmGrain: (val: number) => void;
  realismLevel: number;
  setRealismLevel: (val: number) => void;
  isTeamMode: boolean;
  setIsTeamMode: (val: boolean) => void;
  teamStyleConfig: any;
  lockTeamStyle: () => void;
  unlockTeamStyle: () => void;
  onReset: () => void;
  referenceImage: ImageData | null;
  setReferenceImage: (img: ImageData | null) => void;
  handleReferenceUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  wardrobeImage: ImageData | null;
  setWardrobeImage: (img: ImageData | null) => void;
  handleWardrobeUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const SectionHeader = ({ id, title, icon: Icon, isOpen, onToggle }: { id: string, title: string, icon: any, isOpen: boolean, onToggle: (id: string) => void }) => (
  <button
    onClick={() => onToggle(id)}
    className={`w-full flex items-center justify-between p-4 text-left transition-all duration-200 group ${
      isOpen 
        ? 'bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100' 
        : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/30 text-zinc-600 dark:text-zinc-400'
    }`}
  >
    <div className="flex items-center gap-3">
      <div className={`p-1.5 rounded-lg transition-colors ${isOpen ? 'bg-white dark:bg-zinc-700 shadow-sm' : 'bg-zinc-100 dark:bg-zinc-800 group-hover:bg-white dark:group-hover:bg-zinc-700'}`}>
        <Icon className={`w-4 h-4 ${isOpen ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-500 dark:text-zinc-400'}`} />
      </div>
      <span className={`text-sm font-medium ${isOpen ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200'}`}>
        {title}
      </span>
    </div>
    <motion.div
      animate={{ rotate: isOpen ? 180 : 0 }}
      transition={{ duration: 0.2 }}
    >
      <ChevronDown className={`w-4 h-4 ${isOpen ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'}`} />
    </motion.div>
  </button>
);

const SelectWithCustom = ({
  label,
  icon: Icon,
  options,
  selectedValue,
  onSelectChange,
  customValue,
  onCustomChange,
  description
}: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
      {Icon && <Icon className="w-3 h-3" />}
      {label}
    </label>
    <div className="relative">
      <select 
        value={selectedValue}
        onChange={(e) => onSelectChange(e.target.value)}
        className="w-full appearance-none bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent transition-all"
      >
        {options.map((opt: any) => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
    </div>
    {description && selectedValue !== 'custom' && (
      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 ml-1">
        {description}
      </p>
    )}
    <AnimatePresence>
      {selectedValue === 'custom' && (
        <motion.div
          initial={{ opacity: 0, height: 0, marginTop: 0 }}
          animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          className="overflow-hidden"
        >
          <input
            type="text"
            value={customValue}
            onChange={(e) => onCustomChange(e.target.value)}
            placeholder={`Describe your custom ${label.toLowerCase()}...`}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all"
          />
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

export function CustomizationPanel({
  selectedAttire, setSelectedAttire, customAttireText, setCustomAttireText,
  selectedColor, setSelectedColor, customColorText, setCustomColorText,
  selectedBackground, setSelectedBackground, customBackgroundText, setCustomBackgroundText,
  selectedRatio, setSelectedRatio,
  selectedEyewear, setSelectedEyewear, customEyewearText, setCustomEyewearText,
  selectedHairstyle, setSelectedHairstyle, customHairstyleText, setCustomHairstyleText,
  selectedPose, setSelectedPose, customPoseText, setCustomPoseText,
  selectedLighting, setSelectedLighting, customLightingText, setCustomLightingText,
  lightingDirection, setLightingDirection,
  appearanceHints, setAppearanceHints,
  backgroundBlur, setBackgroundBlur,
  lightingWarmth, setLightingWarmth,
  expressionIntensity, setExpressionIntensity,
  skinSmoothing, setSkinSmoothing,
  teethWhitening, setTeethWhitening,
  eyeBrightening, setEyeBrightening,
  filmGrain, setFilmGrain,
  realismLevel, setRealismLevel,
  isTeamMode, setIsTeamMode,
  teamStyleConfig, lockTeamStyle, unlockTeamStyle,
  onReset,
  referenceImage,
  setReferenceImage,
  handleReferenceUpload,
  wardrobeImage,
  setWardrobeImage,
  handleWardrobeUpload
}: CustomizationPanelProps) {
  const { t } = useLanguage();
  const [openSection, setOpenSection] = useState<string | null>('subject');

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 mt-8">
      {/* Team Mode Banner */}
      <div className={`mb-6 p-4 rounded-2xl border transition-all ${
        isTeamMode 
          ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800/50' 
          : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
      }`}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${isTeamMode ? 'bg-emerald-500 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t('teamConsistency')}</h3>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-medium">{t('corporateEngine')}</p>
            </div>
          </div>
          {isTeamMode ? (
            <button 
              onClick={unlockTeamStyle}
              className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <Unlock className="w-3 h-3" />
              {t('unlockStyle')}
            </button>
          ) : (
            <button 
              onClick={lockTeamStyle}
              className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 hover:underline flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              {t('lockStyle')}
            </button>
          )}
        </div>
        
        {isTeamMode ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-100/50 dark:bg-emerald-900/30 px-3 py-2 rounded-xl">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t('styleLocked')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-[10px] rounded-md text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                {LIGHTING_PRESETS.find(l => l.id === teamStyleConfig?.selectedLighting)?.name}
              </span>
              <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-[10px] rounded-md text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                {BACKGROUND_OPTIONS.find(b => b.id === teamStyleConfig?.selectedBackground)?.name}
              </span>
              <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-[10px] rounded-md text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                {ATTIRE_OPTIONS.find(a => a.id === teamStyleConfig?.selectedAttire)?.name}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {t('teamConsistencyDesc')}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
          <Settings2 className="w-4 h-4" />
          3. {t('styleSettings')}
        </h2>
        <button 
          onClick={onReset}
          disabled={isTeamMode}
          className="text-[10px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 px-2 py-1 rounded-md transition-colors disabled:opacity-30"
        >
          {t('resetAll')}
        </button>
      </div>
      
      <div className={`border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900/50 shadow-sm transition-opacity ${isTeamMode ? 'opacity-50 pointer-events-none grayscale-[0.5]' : 'opacity-100'}`}>
        
        {/* Virtual Wardrobe Section */}
        <div>
          <SectionHeader id="wardrobe" title={t('virtualWardrobe')} icon={Shirt} isOpen={openSection === 'wardrobe'} onToggle={toggleSection} />
          <AnimatePresence initial={false}>
            {openSection === 'wardrobe' && (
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
                    
                    {!wardrobeImage ? (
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
                          src={`data:${wardrobeImage.mimeType};base64,${wardrobeImage.data}`} 
                          alt="Wardrobe Reference" 
                          fill
                          className="object-cover"
                          unoptimized
                        />
                        <button 
                          onClick={() => setWardrobeImage(null)}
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

                  {wardrobeImage && (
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

        {/* Lighting Studio Section */}
        <div>
          <SectionHeader id="lighting-studio" title={t('lightingStudio')} icon={Zap} isOpen={openSection === 'lighting-studio'} onToggle={toggleSection} />
          <AnimatePresence initial={false}>
            {openSection === 'lighting-studio' && (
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
                    selectedValue={selectedLighting}
                    onSelectChange={setSelectedLighting}
                    customValue={customLightingText}
                    onCustomChange={setCustomLightingText}
                    description={LIGHTING_PRESETS.find(l => l.id === selectedLighting)?.description}
                  />

                  <div className="space-y-3">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('lightDirection')}</label>
                    <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
                      {(['left', 'center', 'right'] as const).map((dir) => (
                        <button
                          key={dir}
                          onClick={() => setLightingDirection(dir)}
                          className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
                            lightingDirection === dir 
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
                        x: lightingDirection === 'left' ? -60 : lightingDirection === 'right' ? 60 : 0,
                        y: lightingDirection === 'center' ? -30 : -10
                      }}
                      className="absolute w-8 h-8 rounded-full bg-amber-200 shadow-[0_0_30px_rgba(251,191,36,0.6)] flex items-center justify-center"
                    >
                      <Sun className="w-4 h-4 text-amber-600" />
                    </motion.div>

                    {/* Light Beam */}
                    <motion.div 
                      animate={{ 
                        rotate: lightingDirection === 'left' ? 45 : lightingDirection === 'right' ? -45 : 0,
                        x: lightingDirection === 'left' ? -30 : lightingDirection === 'right' ? 30 : 0,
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

        {/* AI Retouching Section */}
        <div>
          <SectionHeader id="retouching" title={t('aiRetouching')} icon={Sparkle} isOpen={openSection === 'retouching'} onToggle={toggleSection} />
          <AnimatePresence initial={false}>
            {openSection === 'retouching' && (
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
                      <span className="text-[10px] font-mono text-zinc-400">{skinSmoothing}%</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={skinSmoothing}
                      onChange={(e) => setSkinSmoothing(Number(e.target.value))}
                      className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('teethWhitening')}</label>
                      <span className="text-[10px] font-mono text-zinc-400">{teethWhitening}%</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={teethWhitening}
                      onChange={(e) => setTeethWhitening(Number(e.target.value))}
                      className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('eyeBrightening')}</label>
                      <span className="text-[10px] font-mono text-zinc-400">{eyeBrightening}%</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={eyeBrightening}
                      onChange={(e) => setEyeBrightening(Number(e.target.value))}
                      className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Photographic Realism Section */}
        <div>
          <SectionHeader id="realism" title={t('photographicRealism') || 'Photographic Realism'} icon={Camera} isOpen={openSection === 'realism'} onToggle={toggleSection} />
          <AnimatePresence initial={false}>
            {openSection === 'realism' && (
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
                      <span className="text-[10px] font-mono text-zinc-400">{filmGrain}%</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={filmGrain}
                      onChange={(e) => setFilmGrain(Number(e.target.value))}
                      className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                    />
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      Adds analog noise and texture for a vintage or documentary aesthetic.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 dark:text-zinc-500">{t('rawLook') || 'Raw / Unedited Look'}</label>
                      <span className="text-[10px] font-mono text-zinc-400">{realismLevel}%</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={realismLevel}
                      onChange={(e) => setRealismLevel(Number(e.target.value))}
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

        {/* Style Reference Section */}
        <div>
          <SectionHeader id="reference" title={t('styleReference')} icon={Palette} isOpen={openSection === 'reference'} onToggle={toggleSection} />
          <AnimatePresence initial={false}>
            {openSection === 'reference' && (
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
                  
                  {referenceImage ? (
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 group">
                      <Image
                        src={`data:${referenceImage.mimeType};base64,${referenceImage.data}`} 
                        alt="Style Reference" 
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          onClick={() => setReferenceImage(null)}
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

        {/* Subject Details Section */}
        <div>
          <SectionHeader id="subject" title={t('subjectDetails')} icon={User} isOpen={openSection === 'subject'} onToggle={toggleSection} />
          <AnimatePresence initial={false}>
            {openSection === 'subject' && (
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
                      selectedValue={selectedAttire}
                      onSelectChange={setSelectedAttire}
                      customValue={customAttireText}
                      onCustomChange={setCustomAttireText}
                    />

                    <SelectWithCustom
                      label={t('colorPalette')}
                      icon={Palette}
                      options={COLOR_OPTIONS}
                      selectedValue={selectedColor}
                      onSelectChange={setSelectedColor}
                      customValue={customColorText}
                      onCustomChange={setCustomColorText}
                    />

                    <SelectWithCustom
                      label={t('hairstyle')}
                      icon={Scissors}
                      options={HAIRSTYLE_OPTIONS}
                      selectedValue={selectedHairstyle}
                      onSelectChange={setSelectedHairstyle}
                      customValue={customHairstyleText}
                      onCustomChange={setCustomHairstyleText}
                    />

                    <SelectWithCustom
                      label={t('eyewear')}
                      icon={Glasses}
                      options={EYEWEAR_OPTIONS}
                      selectedValue={selectedEyewear}
                      onSelectChange={setSelectedEyewear}
                      customValue={customEyewearText}
                      onCustomChange={setCustomEyewearText}
                    />

                    <div className="sm:col-span-2">
                      <SelectWithCustom
                        label={t('pose')}
                        icon={Camera}
                        options={POSE_OPTIONS}
                        selectedValue={selectedPose}
                        onSelectChange={setSelectedPose}
                        customValue={customPoseText}
                        onCustomChange={setCustomPoseText}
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
                      value={appearanceHints}
                      onChange={(e) => setAppearanceHints(e.target.value)}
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
                      value={expressionIntensity}
                      onChange={(e) => setExpressionIntensity(Number(e.target.value))}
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

        {/* Environment Section */}
        <div>
          <SectionHeader id="environment" title={t('environmentLighting')} icon={ImageIcon} isOpen={openSection === 'environment'} onToggle={toggleSection} />
          <AnimatePresence initial={false}>
            {openSection === 'environment' && (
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
                    selectedValue={selectedBackground}
                    onSelectChange={setSelectedBackground}
                    customValue={customBackgroundText}
                    onCustomChange={setCustomBackgroundText}
                    description={BACKGROUND_OPTIONS.find(b => b.id === selectedBackground)?.description}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{t('backgroundBlur')}</label>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">{backgroundBlur}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={backgroundBlur}
                        onChange={(e) => setBackgroundBlur(Number(e.target.value))}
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
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">{lightingWarmth > 0 ? '+' : ''}{lightingWarmth}</span>
                      </div>
                      <input 
                        type="range"
                        min="-50"
                        max="50"
                        value={lightingWarmth}
                        onChange={(e) => setLightingWarmth(Number(e.target.value))}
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

        {/* Settings Section */}
        <div>
          <SectionHeader id="settings" title={t('outputSettings')} icon={Sliders} isOpen={openSection === 'settings'} onToggle={toggleSection} />
          <AnimatePresence initial={false}>
            {openSection === 'settings' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="p-4 space-y-4 border-t border-zinc-100 dark:border-zinc-800/50">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{t('aspectRatio')}</label>
                    <div className="relative">
                      <select 
                        value={selectedRatio}
                        onChange={(e) => setSelectedRatio(e.target.value)}
                        className="w-full appearance-none bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent transition-all"
                      >
                        {ASPECT_RATIOS.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
