
import { ThemeConfig, ThemeType, BookDetails } from '../types';

export const THEMES: Record<ThemeType, ThemeConfig> = {
  default: {
    id: 'default',
    primary: 'indigo',
    bg: 'bg-[#fafafa] dark:bg-slate-950',
    surface: 'bg-white dark:bg-slate-900',
    border: 'border-gray-100 dark:border-slate-800',
    text: 'text-gray-900 dark:text-gray-100',
    accent: 'bg-indigo-600 text-white hover:bg-indigo-700',
    font: 'font-sans',
    pattern: 'bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:24px_24px]'
  },
  cyber: {
    id: 'cyber',
    primary: 'cyan',
    bg: 'bg-black',
    surface: 'bg-slate-900/80 backdrop-blur-md',
    border: 'border-cyan-500/30',
    text: 'text-cyan-50',
    accent: 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]',
    font: 'font-sans',
    pattern: 'bg-[linear-gradient(to_right,#083344_1px,transparent_1px),linear-gradient(to_bottom,#083344_1px,transparent_1px)] [background-size:40px_40px]'
  },
  arcane: {
    id: 'arcane',
    primary: 'amber',
    bg: 'bg-[#1a0b2e] dark:bg-[#0d041a]',
    surface: 'bg-indigo-950/40 backdrop-blur-lg border-amber-500/20',
    border: 'border-amber-500/30',
    text: 'text-amber-50',
    accent: 'bg-gradient-to-r from-amber-400 to-yellow-600 text-indigo-950 hover:from-amber-300 hover:to-yellow-500',
    font: 'font-serif',
    pattern: 'bg-[url("https://www.transparenttextures.com/patterns/constellation.png")] opacity-20'
  },
  vintage: {
    id: 'vintage',
    primary: 'stone',
    bg: 'bg-[#f4ead5]',
    surface: 'bg-[#fdfbf7] border-stone-300',
    border: 'border-stone-300',
    text: 'text-stone-900',
    accent: 'bg-stone-800 text-stone-100 hover:bg-stone-900',
    font: 'font-serif',
    pattern: 'bg-[url("https://www.transparenttextures.com/patterns/old-paper.png")]'
  },
  noir: {
    id: 'noir',
    primary: 'rose',
    bg: 'bg-neutral-950',
    surface: 'bg-neutral-900/90 border-neutral-800',
    border: 'border-neutral-800',
    text: 'text-neutral-100',
    accent: 'bg-rose-700 text-white hover:bg-rose-600 shadow-lg',
    font: 'font-serif',
    pattern: 'bg-[url("https://www.transparenttextures.com/patterns/pinstriped-suit.png")] opacity-10'
  },
  blush: {
    id: 'blush',
    primary: 'pink',
    bg: 'bg-rose-50 dark:bg-rose-950/20',
    surface: 'bg-white dark:bg-slate-900 border-rose-100 dark:border-rose-900/50',
    border: 'border-rose-100 dark:border-rose-900/50',
    text: 'text-rose-900 dark:text-rose-100',
    accent: 'bg-rose-400 text-white hover:bg-rose-500',
    font: 'font-serif',
    pattern: 'bg-[url("https://www.transparenttextures.com/patterns/binding-dark.png")] opacity-5'
  },
  wilderness: {
    id: 'wilderness',
    primary: 'emerald',
    bg: 'bg-stone-50 dark:bg-emerald-950/10',
    surface: 'bg-white/90 dark:bg-emerald-900/20 backdrop-blur-md border-emerald-100 dark:border-emerald-800',
    border: 'border-emerald-100 dark:border-emerald-800',
    text: 'text-emerald-900 dark:text-emerald-50',
    accent: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200 shadow-md',
    font: 'font-sans',
    pattern: 'bg-[url("https://www.transparenttextures.com/patterns/pave.png")] opacity-10'
  },
  oceanic: {
    id: 'oceanic',
    primary: 'sky',
    bg: 'bg-slate-50 dark:bg-sky-950/20',
    surface: 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-sky-100 dark:border-sky-800',
    border: 'border-sky-100 dark:border-sky-800',
    text: 'text-sky-900 dark:text-sky-50',
    accent: 'bg-sky-500 text-white hover:bg-sky-600 shadow-sky-200 shadow-md',
    font: 'font-sans',
    pattern: 'bg-[url("https://www.transparenttextures.com/patterns/wavecut.png")] opacity-10'
  },
  royal: {
    id: 'royal',
    primary: 'purple',
    bg: 'bg-slate-50 dark:bg-purple-950/20',
    surface: 'bg-white/90 dark:bg-purple-900/20 backdrop-blur-md border-purple-200 dark:border-purple-800',
    border: 'border-purple-200 dark:border-purple-800',
    text: 'text-purple-900 dark:text-purple-50',
    accent: 'bg-purple-600 text-white hover:bg-purple-700 shadow-purple-200 shadow-md',
    font: 'font-serif',
    pattern: 'bg-[url("https://www.transparenttextures.com/patterns/az-subtle.png")] opacity-10'
  },
  academic: {
    id: 'academic',
    primary: 'amber',
    bg: 'bg-[#f8f5f0] dark:bg-[#1a1612]',
    surface: 'bg-white dark:bg-[#25201a] border-[#e5e0d8] dark:border-[#3d342a]',
    border: 'border-[#e5e0d8] dark:border-[#3d342a]',
    text: 'text-[#3d2b1f] dark:text-[#f2e9e1]',
    accent: 'bg-[#8d6e63] text-white hover:bg-[#795548] shadow-[#d7ccc8] shadow-sm',
    font: 'font-serif',
    pattern: 'bg-[url("https://www.transparenttextures.com/patterns/cream-paper.png")]'
  }
};

export const getThemeForBook = (details: BookDetails | undefined): ThemeConfig => {
  if (!details || !details.genre) return THEMES.default;

  const genre = details.genre.toLowerCase();
  
  if (genre.includes('sci-fi') || genre.includes('science fiction') || genre.includes('cyberpunk') || genre.includes('future') || genre.includes('tech')) {
    return THEMES.cyber;
  }
  
  if (genre.includes('fantasy') || genre.includes('magic') || genre.includes('mythology') || genre.includes('spell')) {
    return THEMES.arcane;
  }
  
  if (genre.includes('classic') || genre.includes('historical') || genre.includes('biography') || genre.includes('memoir')) {
    return THEMES.vintage;
  }
  
  if (genre.includes('horror') || genre.includes('thriller') || genre.includes('noir') || genre.includes('crime') || genre.includes('detective')) {
    return THEMES.noir;
  }
  
  if (genre.includes('romance') || genre.includes('poetry') || genre.includes('love') || genre.includes('drama')) {
    return THEMES.blush;
  }

  if (genre.includes('nature') || genre.includes('adventure') || genre.includes('survival') || genre.includes('travel') || genre.includes('wilderness')) {
    return THEMES.wilderness;
  }

  if (genre.includes('ocean') || genre.includes('sea') || genre.includes('water') || genre.includes('nautical') || genre.includes('marine')) {
    return THEMES.oceanic;
  }

  if (genre.includes('royal') || genre.includes('epic') || genre.includes('kings') || genre.includes('queens') || genre.includes('palace') || genre.includes('kingdom')) {
    return THEMES.royal;
  }

  if (genre.includes('philosophy') || genre.includes('education') || genre.includes('academic') || genre.includes('science') || genre.includes('dark academia') || genre.includes('study')) {
    return THEMES.academic;
  }

  return THEMES.default;
};
