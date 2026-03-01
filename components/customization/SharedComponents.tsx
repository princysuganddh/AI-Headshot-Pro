import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

export const SectionHeader = ({ id, title, icon: Icon, isOpen, onToggle }: { id: string, title: string, icon: any, isOpen: boolean, onToggle: (id: string) => void }) => (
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

export const SelectWithCustom = ({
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
