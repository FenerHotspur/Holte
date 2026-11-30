
import React, { useState } from 'react';
import { X, Moon, Sun, Volume2, VolumeX, Globe, Palette, Trash2, ShieldAlert, Sparkles, ChevronRight, Check } from 'lucide-react';
import { Language, ThemeType, AppSettings } from '../types';
import { THEMES } from '../utils/themeHelper';
import { playSound } from '../utils/soundEffects';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  isDarkMode: boolean;
  onDarkModeToggle: () => void;
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
}

export const SettingsPanel: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  language, 
  onLanguageChange, 
  isDarkMode, 
  onDarkModeToggle,
  settings,
  onSettingsChange
}) => {
  const [resetConfirm, setResetConfirm] = useState(false);

  const toggleSound = () => {
    const newValue = !settings.soundEnabled;
    onSettingsChange({ ...settings, soundEnabled: newValue });
    localStorage.setItem('biblioquest_sound_enabled', newValue.toString());
    if (newValue) playSound('click');
  };

  const setManualTheme = (theme: ThemeType | 'auto') => {
    onSettingsChange({ ...settings, themeOverride: theme });
    playSound('click');
  };

  const handleHardReset = () => {
    if (resetConfirm) {
      localStorage.clear();
      window.location.reload();
    } else {
      setResetConfirm(true);
      setTimeout(() => setResetConfirm(false), 5000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex justify-end overflow-hidden font-sans">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity animate-fadeIn"
        onClick={onClose}
      />
      
      <div className={`relative w-full max-w-md h-full bg-white dark:bg-slate-900 shadow-2xl border-l border-gray-100 dark:border-slate-800 flex flex-col animate-slideRight`}>
        {/* Header */}
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">Settings</h2>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Global Preferences</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-10">
          {/* Section: Appearance */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Palette className="w-3.5 h-3.5" /> Appearance
            </h3>
            
            <div className="space-y-6">
              {/* Dark Mode Toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-indigo-600 text-white' : 'bg-amber-100 text-amber-600'}`}>
                    {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Dark Mode</p>
                    <p className="text-xs text-gray-500">Easier on the eyes at night</p>
                  </div>
                </div>
                <button 
                  onClick={onDarkModeToggle}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${isDarkMode ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-slate-700'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              {/* Theme Selector */}
              <div className="space-y-3">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">UI Skin</p>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setManualTheme('auto')}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${settings.themeOverride === 'auto' ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-900/30 dark:border-indigo-800' : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-800'}`}
                  >
                    <span className="text-xs font-bold">Auto (Genre)</span>
                    {settings.themeOverride === 'auto' && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                  </button>
                  {Object.entries(THEMES).map(([id, theme]) => (
                    <button 
                      key={id}
                      onClick={() => setManualTheme(id as ThemeType)}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all ${settings.themeOverride === id ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-900/30 dark:border-indigo-800' : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-800'}`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${theme.bg.split(' ')[0]}`} />
                        <span className="text-xs font-bold capitalize">{id}</span>
                      </div>
                      {settings.themeOverride === id && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section: Localization */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" /> Localization
            </h3>
            
            <div className="grid grid-cols-3 gap-2">
              {(['en', 'tr', 'da'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => { onLanguageChange(lang); playSound('click'); }}
                  className={`py-3 rounded-xl border font-bold text-sm transition-all ${language === lang ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-gray-50 dark:bg-slate-800 border-gray-100 dark:border-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100'}`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </section>

          {/* Section: Audio */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Volume2 className="w-3.5 h-3.5" /> Audio
            </h3>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-gray-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${settings.soundEnabled ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Sound Effects</p>
                  <p className="text-xs text-gray-500">Navigation and UI feedback</p>
                </div>
              </div>
              <button 
                onClick={toggleSound}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${settings.soundEnabled ? 'bg-green-500' : 'bg-gray-200 dark:bg-slate-700'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${settings.soundEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </section>

          {/* Section: System / Danger Zone */}
          <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-slate-800">
            <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5" /> Danger Zone
            </h3>
            
            <button 
              onClick={handleHardReset}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${resetConfirm ? 'bg-red-600 border-red-600 text-white animate-shake' : 'bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/30 text-red-600'}`}
            >
              <div className="flex items-center gap-3 text-left">
                <Trash2 className="w-5 h-5 shrink-0" />
                <div>
                  <p className="text-sm font-bold">{resetConfirm ? 'Are you absolutely sure?' : 'Clear All Progress'}</p>
                  <p className={`text-xs ${resetConfirm ? 'text-red-100' : 'text-red-400'}`}>This cannot be undone</p>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 transition-transform ${resetConfirm ? 'rotate-90' : ''}`} />
            </button>
          </section>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50 flex flex-col items-center gap-2">
           <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
              <Sparkles className="w-3 h-3 text-indigo-500" /> Holte v2.5
           </div>
           <p className="text-[10px] text-gray-400 text-center px-4 leading-relaxed">
             Settings are automatically saved to your local session and synced with your cloud profile.
           </p>
        </div>
      </div>
    </div>
  );
};
