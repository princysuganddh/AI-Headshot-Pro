import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Linkedin, Twitter, Instagram, Facebook, Youtube, Github, MessageCircle, Image as ImageIcon, Loader2 } from 'lucide-react';
import { ImageData } from '@/lib/types';
import { useLanguage } from './LanguageContext';

interface SocialExportModalProps {
  image: ImageData;
  onClose: () => void;
}

const getExportOptions = (t: any) => [
  {
    id: 'original',
    name: t('originalHighRes'),
    icon: ImageIcon,
    description: t('originalHighResDesc'),
    width: null,
    height: null,
  },
  {
    id: 'linkedin',
    name: t('linkedinProfile'),
    icon: Linkedin,
    description: t('linkedinProfileDesc'),
    width: 400,
    height: 400,
  },
  {
    id: 'twitter',
    name: t('twitterProfile'),
    icon: Twitter,
    description: t('twitterProfileDesc'),
    width: 400,
    height: 400,
  },
  {
    id: 'instagram',
    name: t('instagramProfile'),
    icon: Instagram,
    description: t('instagramProfileDesc'),
    width: 320,
    height: 320,
  },
  {
    id: 'facebook',
    name: t('facebookProfile'),
    icon: Facebook,
    description: t('facebookProfileDesc'),
    width: 180,
    height: 180,
  },
  {
    id: 'youtube',
    name: t('youtubeChannel'),
    icon: Youtube,
    description: t('youtubeChannelDesc'),
    width: 800,
    height: 800,
  },
  {
    id: 'whatsapp',
    name: t('whatsappProfile'),
    icon: MessageCircle,
    description: t('whatsappProfileDesc'),
    width: 500,
    height: 500,
  },
  {
    id: 'github',
    name: t('githubProfile'),
    icon: Github,
    description: t('githubProfileDesc'),
    width: 500,
    height: 500,
  },
];

export function SocialExportModal({ image, onClose }: SocialExportModalProps) {
  const { t } = useLanguage();
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const EXPORT_OPTIONS = getExportOptions(t);

  const handleExport = async (option: typeof EXPORT_OPTIONS[0]) => {
    setIsExporting(option.id);
    
    try {
      const dataUrl = `data:${image.mimeType};base64,${image.data}`;
      
      if (!option.width || !option.height) {
        // Download original
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `headshot-original-${Date.now()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setIsExporting(null);
        return;
      }

      // Resize image using canvas
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = dataUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = option.width;
      canvas.height = option.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get canvas context');

      // Calculate crop to maintain aspect ratio and fill the target dimensions
      const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
      const x = (canvas.width / scale - img.width) / 2;
      const y = (canvas.height / scale - img.height) / 2;

      ctx.fillStyle = '#ffffff'; // Background color if needed
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, x * scale, y * scale, img.width * scale, img.height * scale);

      const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.95);
      
      const link = document.createElement('a');
      link.href = resizedDataUrl;
      link.download = `headshot-${option.id}-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (error) {
      console.error('Export failed:', error);
      alert(t('exportFailed'));
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{t('exportHeadshot')}</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('exportHeadshotDesc')}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-2 max-h-[50vh] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
          {EXPORT_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isDownloading = isExporting === option.id;
            
            return (
              <button
                key={option.id}
                onClick={() => handleExport(option)}
                disabled={isExporting !== null}
                className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 group-hover:bg-white dark:group-hover:bg-zinc-700 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 shadow-sm transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">{option.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{option.description}</p>
                  </div>
                </div>
                
                <div className="text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors">
                  {isDownloading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Download className="w-5 h-5" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800 text-center">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t('exportAutoCropDesc')}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
