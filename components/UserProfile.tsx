
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile as UserProfileType, BookDetails, Language, VisitedLocation, PlaceType, Achievement, QuizDifficulty } from '../types';
import { translations } from '../translations';
import ReaderDna from './ReaderDna';
import Leaderboard from './Leaderboard';
import ActiveChallenges from './ActiveChallenges';
import BookAdaptations from './BookAdaptations';
import WeatherWidget from './WeatherWidget';
import SpotifyPlayer from './SpotifyPlayer';
import { User, BookOpen, Check, Camera, Info, X, Calendar, Feather, Tag, Book, MapPin, Landmark, Library as LibraryIcon, Bookmark, Sparkles, AlertCircle, Swords, Newspaper, Dna, Trophy, Zap, Shield, LayoutList, Share2, LogOut, Lock, Loader2, Flame, Target, Clapperboard, ImageOff, Crown, Star, Egg, Search, Edit2, PenTool, BarChart3, ChevronRight, Scale, Columns2 } from 'lucide-react';
import { getBookDetails } from '../services/geminiService';
import { playSound } from '../utils/soundEffects';

const PRESET_AVATARS = [
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Zack',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Sarah',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Milo',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Lilith',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Oliver',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Maya',
];

const bookDataCache = new Map<string, { details?: BookDetails }>();

const getLevelTheme = (level: number) => {
  if (level >= 50) return { bg: 'bg-slate-900', text: 'text-amber-100', accent: 'border-amber-500/50', accentBg: 'bg-amber-500/10', rank: 'Literary Archmage', icon: Crown, border: 'border-amber-500/30', headerGradient: 'bg-gradient-to-b from-slate-800 to-slate-900', barColor: 'from-amber-400 to-yellow-600', darkBgTint: 'dark:bg-black' };
  if (level >= 30) return { bg: 'bg-indigo-900', text: 'text-indigo-50', accent: 'border-indigo-400/50', accentBg: 'bg-indigo-400/10', rank: 'Keeper of Tomes', icon: Book, border: 'border-indigo-400/30', headerGradient: 'bg-gradient-to-b from-indigo-800 to-indigo-900', barColor: 'from-indigo-400 to-purple-500', darkBgTint: 'dark:bg-slate-950' };
  if (level >= 10) return { bg: 'bg-emerald-900', text: 'text-emerald-50', accent: 'border-emerald-400/50', accentBg: 'bg-emerald-400/10', rank: 'Scroll Hunter', icon: MapPin, border: 'border-emerald-400/30', headerGradient: 'bg-gradient-to-b from-emerald-800 to-emerald-900', barColor: 'from-emerald-400 to-teal-500', darkBgTint: 'dark:bg-slate-900' };
  return { bg: 'bg-white', text: 'text-gray-900', accent: 'border-gray-200', accentBg: 'bg-gray-100', rank: 'Novice Bibliophile', icon: Feather, border: 'border-gray-100', headerGradient: 'bg-white', barColor: 'from-indigo-500 to-blue-500', darkBgTint: 'dark:bg-slate-900' };
};

const getPatternStyle = (level: number) => {
    if (level >= 50) return { backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(251, 191, 36, 0.05) 0%, transparent 70%)' };
    return {};
};

interface BookItemProps {
    book: string;
    onOpenQuiz: (book: string) => void;
    onOpenReviews: (book: string) => void;
    onOpenAdaptations: (book: string) => void;
    onGenerateSticker: (book: string) => void;
    onDetails: (book: string, coverUrl?: string) => void;
    compareMode?: boolean;
    isSelected?: boolean;
    onToggleSelect?: (book: string) => void;
    t: any;
}

const BookItem: React.FC<BookItemProps> = ({ book, onOpenQuiz, onOpenReviews, onOpenAdaptations, onGenerateSticker, onDetails, compareMode, isSelected, onToggleSelect, t }) => {
    const coverUrl = `https://covers.openlibrary.org/b/title/${encodeURIComponent(book)}-L.jpg?default=false`;
    
    const handleClick = () => {
        if (compareMode && onToggleSelect) {
            onToggleSelect(book);
        } else {
            onDetails(book, coverUrl);
        }
    };

    return (
        <div className="group relative flex flex-col h-full animate-fadeIn">
            {/* The Book Card */}
            <div 
                className={`relative aspect-[2/3] bg-white dark:bg-slate-800 rounded-2xl shadow-md transition-all duration-500 overflow-hidden border cursor-pointer ${
                    isSelected ? 'ring-4 ring-indigo-500 border-indigo-500 scale-105 shadow-indigo-200' : 'border-gray-100 dark:border-slate-700 hover:-translate-y-2 hover:shadow-2xl'
                }`}
                onClick={handleClick}
            >
                {/* Fallback View (Shown if image fails or while loading) */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 flex flex-col p-6 items-center justify-center text-center">
                    <div className="bg-white/50 dark:bg-white/10 p-4 rounded-full mb-4">
                        <BookOpen className="w-10 h-10 text-indigo-300 dark:text-indigo-400" />
                    </div>
                    <h4 className="font-serif font-bold text-gray-800 dark:text-gray-200 text-sm leading-tight line-clamp-3">
                        {book}
                    </h4>
                    <span className="text-[10px] font-bold text-indigo-400 dark:text-indigo-500 uppercase tracking-widest mt-4">Read</span>
                </div>
                
                {/* Book Cover Image */}
                <img 
                    src={coverUrl}
                    alt={book}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                />

                {/* Compare Checkmark */}
                {compareMode && (
                    <div className={`absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                        isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white/50 border-white text-transparent'
                    }`}>
                        <Check className="w-4 h-4" />
                    </div>
                )}

                {/* Hover Overlay with Primary Actions (Disabled in compare mode) */}
                {!compareMode && (
                    <div className="absolute inset-0 bg-indigo-900/80 backdrop-blur-[4px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-3 p-4">
                        <button 
                            onClick={(e) => { e.stopPropagation(); onOpenQuiz(book); }}
                            className="w-full py-3 bg-white text-indigo-900 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 shadow-xl active:scale-95"
                        >
                            <Trophy className="w-4 h-4" /> Start Quiz
                        </button>
                        <div className="flex gap-2 w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-75">
                            <button 
                                onClick={(e) => { e.stopPropagation(); onOpenReviews(book); }}
                                className="flex-1 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl flex items-center justify-center transition-colors"
                                title="View Reviews"
                            >
                                <Newspaper className="w-4 h-4" />
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onOpenAdaptations(book); }}
                                className="flex-1 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl flex items-center justify-center transition-colors"
                                title="Screen Adaptations"
                            >
                                <Clapperboard className="w-4 h-4" />
                            </button>
                        </div>
                        <button 
                            onClick={(e) => { e.stopPropagation(); onDetails(book, coverUrl); }}
                            className="text-[10px] font-bold text-white/70 hover:text-white transition-colors flex items-center gap-1 uppercase tracking-widest mt-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-150"
                        >
                            Details <ChevronRight className="w-3 h-3" />
                        </button>
                    </div>
                )}
            </div>
            
            {/* Title Label (Visible below on mobile or for accessibility) */}
            <div className="mt-3 px-1">
                <h5 className="text-[11px] font-bold text-gray-500 dark:text-gray-400 truncate uppercase tracking-tight">
                    {book}
                </h5>
            </div>
        </div>
    );
};

interface Props {
  user: UserProfileType;
  onUpdateTitle: (title: string) => void;
  onUpdateAvatar: (url: string) => void;
  onUpdateDna?: (svg: string) => void;
  onStartReading: () => void;
  onOpenQuiz: (book: string) => void;
  onOpenReviews: (book: string) => void;
  onOpenAdaptations: (book: string) => void;
  onGenerateSticker: (book: string) => void;
  onLogout?: () => void;
  onEasterEggFound?: () => void;
  language: Language;
}

export const UserProfile: React.FC<Props> = ({ user, onUpdateTitle, onUpdateAvatar, onUpdateDna, onStartReading, onOpenQuiz, onOpenReviews, onOpenAdaptations, onGenerateSticker, onLogout, onEasterEggFound, language }) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(user.currentTitle);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<'books' | 'quests' | 'history' | 'passport' | 'stickers' | 'dna' | 'cinema'>('books');
  const [bookFilter, setBookFilter] = useState('');
  
  // Book Details Modal State
  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [selectedBookCover, setSelectedBookCover] = useState<string | null>(null);
  const [bookDetails, setBookDetails] = useState<BookDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [modalCopied, setModalCopied] = useState(false);
  
  // Comparison State
  const [compareMode, setCompareMode] = useState(false);
  const [selectedToCompare, setSelectedToCompare] = useState<string[]>([]);
  const [compareResult, setCompareResult] = useState<BookDetails[] | null>(null);

  // Easter Egg State
  const [easterEggVisible, setEasterEggVisible] = useState(false);
  const [easterEggCollected, setEasterEggCollected] = useState(false);
  
  // Achievement Modal State
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  const t = translations[language].profile;
  const modalRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  const theme = getLevelTheme(user.level);

  // XP Calculations
  const xpPerLevel = 300;
  const previousLevelXp = (user.level - 1) * xpPerLevel;
  const currentLevelXp = Math.max(0, user.xp - previousLevelXp);
  const progressPercent = Math.min(100, (currentLevelXp / xpPerLevel) * 100);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditingTitle && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [isEditingTitle]);

  const handleSaveTitle = () => {
    if (tempTitle.trim()) {
        onUpdateTitle(tempTitle);
        setIsEditingTitle(false);
        playSound('click');
    }
  };

  const toggleCompareSelection = (title: string) => {
    setSelectedToCompare(prev => {
        if (prev.includes(title)) {
            return prev.filter(t => t !== title);
        }
        if (prev.length >= 2) {
            return [prev[1], title];
        }
        return [...prev, title];
    });
    playSound('click');
  };

  const handleStartComparison = async () => {
      if (selectedToCompare.length !== 2) return;
      setLoadingDetails(true);
      
      const results: BookDetails[] = [];
      for (const title of selectedToCompare) {
          if (bookDataCache.has(title)) {
              results.push(bookDataCache.get(title)!.details!);
          } else {
              const d = await getBookDetails(title, language);
              if (d) {
                  bookDataCache.set(title, { details: d });
                  results.push(d);
              }
          }
      }
      setCompareResult(results);
      setLoadingDetails(false);
      playSound('complete');
  };

  const handleBookClick = async (bookTitle: string, coverUrl?: string) => {
    if (!bookTitle) return;
    
    // If no coverUrl provided, generate fallback
    const cover = coverUrl || `https://covers.openlibrary.org/b/title/${encodeURIComponent(bookTitle)}-L.jpg?default=false`;

    setSelectedBook(bookTitle);
    setSelectedBookCover(cover);
    setLoadingDetails(true);
    
    // Reset Easter Egg for new book
    setEasterEggVisible(false);
    setEasterEggCollected(false);
    
    // Determine if egg should appear (30% chance)
    if (Math.random() > 0.7) {
        setEasterEggVisible(true);
    }
    
    if (bookDataCache.has(bookTitle)) {
        setBookDetails(bookDataCache.get(bookTitle)?.details || null);
        setLoadingDetails(false);
    } else {
        const details = await getBookDetails(bookTitle, language);
        if (details) {
            bookDataCache.set(bookTitle, { details });
            setBookDetails(details);
        }
        setLoadingDetails(false);
    }
  };

  const handleCollectEasterEgg = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!easterEggCollected && onEasterEggFound) {
          setEasterEggCollected(true);
          onEasterEggFound();
      }
  };

  const closeModal = () => {
    setSelectedBook(null);
    setSelectedBookCover(null);
    setBookDetails(null);
    setSelectedAchievement(null);
    setModalCopied(false);
    setCompareResult(null);
  };

  const handleModalShare = () => {
      if (selectedBook) {
          navigator.clipboard.writeText(selectedBook);
          setModalCopied(true);
          setTimeout(() => setModalCopied(false), 2000);
      }
  };

  const handleAvatarSelect = (url: string) => {
    onUpdateAvatar(url);
    setShowAvatarMenu(false);
    playSound('click');
  };

  // Close modal on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const PlaceIcon = ({ type }: { type: PlaceType | 'setting' }) => {
      switch(type) {
          case 'library': return <LibraryIcon className="w-4 h-4 text-indigo-600" aria-hidden="true" />;
          case 'bookstore': return <Bookmark className="w-4 h-4 text-emerald-600" aria-hidden="true" />;
          case 'museum': return <Landmark className="w-4 h-4 text-amber-600" aria-hidden="true" />;
          case 'setting': return <MapPin className="w-4 h-4 text-rose-600" aria-hidden="true" />;
          default: return <MapPin className="w-4 h-4 text-gray-500" aria-hidden="true" />;
      }
  };

  const DifficultyBadge = ({ level }: { level: QuizDifficulty }) => {
      let colorClass = "";
      let Icon = Swords;

      switch (level) {
          case 'Easy': 
              colorClass = "bg-green-100 text-green-700 border-green-200"; 
              Icon = Shield;
              break;
          case 'Medium': 
              colorClass = "bg-indigo-100 text-indigo-700 border-indigo-200"; 
              Icon = Swords;
              break;
          case 'Hard': 
              colorClass = "bg-rose-100 text-rose-700 border-rose-200"; 
              Icon = Zap;
              break;
      }

      return (
          <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${colorClass}`}>
              <Icon className="w-3 h-3" />
              {level}
          </span>
      );
  };

  return (
    <div className={`${theme.bg} ${theme.darkBgTint} rounded-[2rem] shadow-soft border ${theme.border} h-full flex flex-col overflow-hidden relative transition-all duration-500 ease-in-out`} style={getPatternStyle(user.level)}>
      
      {/* Sticky Header Section */}
      <header className={`flex-none p-8 pb-6 border-b ${theme.border} ${theme.headerGradient} z-10 sticky top-0 backdrop-blur-md`}>
        
        {/* Top Row with Logout */}
        <div className="flex justify-end items-center mb-4 gap-3">
            <WeatherWidget />
            {onLogout && (
                <button 
                    onClick={onLogout}
                    aria-label="Sign Out"
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 dark:bg-slate-800/80 text-gray-600 dark:text-gray-400 text-xs font-bold hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors shadow-sm border border-gray-100 dark:border-slate-700 focus:ring-2 focus:ring-red-500 focus:outline-none"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                </button>
            )}
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
            {/* Avatar */}
            <div className="relative group shrink-0">
                <button 
                    onClick={() => setShowAvatarMenu(!showAvatarMenu)}
                    className={`w-28 h-28 rounded-full bg-white dark:bg-slate-700 p-1.5 shadow-lg ring-4 ring-white dark:ring-slate-800 hover:scale-105 transition-all overflow-hidden relative focus:outline-none focus:ring-4 focus:ring-indigo-400 ${theme.border}`}
                    aria-label={t.selectAvatar}
                    aria-haspopup="true"
                    aria-expanded={showAvatarMenu}
                >
                    <img src={user.avatar} alt={`Avatar of ${user.name}`} className="w-full h-full object-cover rounded-full bg-gray-100 dark:bg-slate-600" />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full backdrop-blur-[2px]">
                        <Camera className="w-8 h-8 text-white drop-shadow-lg" />
                    </div>
                </button>
                
                {/* Avatar Menu */}
                {showAvatarMenu && (
                    <div className="absolute top-full left-0 mt-2 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 p-4 z-50 w-72 animate-popIn">
                        <div className="grid grid-cols-4 gap-3">
                            {PRESET_AVATARS.map((url, idx) => (
                                <button 
                                    key={idx} 
                                    onClick={() => handleAvatarSelect(url)}
                                    className="w-14 h-14 rounded-full bg-gray-50 dark:bg-slate-700 border-2 border-transparent hover:border-indigo-500 overflow-hidden transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    aria-label={`Select avatar ${idx + 1}`}
                                >
                                    <img src={url} alt="" className="w-full h-full" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* User Info */}
            <div className="flex-1 min-w-0 w-full">
                <div className="flex flex-col gap-4 mb-2">
                    <div>
                         <h2 className="text-3xl font-serif font-bold text-gray-900 dark:text-white tracking-tight truncate">
                            {user.name}
                        </h2>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${theme.border} ${theme.accent} ${theme.accentBg} shadow-sm mt-2`}>
                            {theme.icon && <theme.icon className="w-3.5 h-3.5 mr-1.5" />}
                            {theme.rank}
                        </span>
                    </div>
                    
                    {/* Prominent Stats Row */}
                    <div className="grid grid-cols-3 gap-3 max-w-lg">
                        <div className="bg-white/60 dark:bg-slate-800/60 px-3 py-2 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center">
                             <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Level</span>
                             <span className="text-xl font-mono font-bold text-indigo-600 dark:text-indigo-400">{user.level}</span>
                        </div>
                        <div className="bg-white/60 dark:bg-slate-800/60 px-3 py-2 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center">
                             <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total XP</span>
                             <span className="text-xl font-mono font-bold text-amber-600 dark:text-amber-400">{user.xp}</span>
                        </div>
                         <div className="bg-white/60 dark:bg-slate-800/60 px-3 py-2 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center group relative" title={`Max Streak: ${user.streak?.maxStreak || 0}`}>
                             <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Streak</span>
                             <div className="flex items-center gap-1.5">
                                <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                                <div className="flex items-baseline gap-0.5">
                                    <span className="text-xl font-mono font-bold text-gray-800 dark:text-gray-200">{user.streak?.currentCount || 0}</span>
                                    <span className="text-[10px] text-gray-400 font-bold opacity-60">/{user.streak?.maxStreak || 0}</span>
                                </div>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Current Reading Status */}
                <div className="flex flex-col gap-4 mt-4">
                    <div className="flex items-center gap-2 group cursor-pointer w-fit" onClick={() => setIsEditingTitle(true)}>
                        {isEditingTitle ? (
                            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-1 rounded-lg border border-indigo-200 dark:border-indigo-900 shadow-sm w-full max-w-md animate-slideRight">
                                <input
                                    ref={editInputRef}
                                    type="text"
                                    value={tempTitle}
                                    onChange={(e) => setTempTitle(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                                    onBlur={handleSaveTitle}
                                    className="px-3 py-1.5 text-sm bg-transparent border-none outline-none text-gray-800 dark:text-white placeholder-gray-400 font-medium w-full"
                                    placeholder={t.placeholder}
                                />
                                <button onClick={handleSaveTitle} className="p-1.5 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-md hover:bg-indigo-200 dark:hover:bg-indigo-900 transition-colors">
                                    <Check className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors py-1">
                                <BookOpen className="w-4 h-4 mr-2" />
                                <span className="font-medium italic">{user.currentTitle || t.placeholder}</span>
                                <Edit2 className="w-3 h-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        )}
                    </div>

                    {/* Rich Current Book Details */}
                    {user.currentBookDetails && (
                        <div className="max-w-xl p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800/50 animate-fadeIn shadow-sm">
                            <h4 className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1.5">
                                    <Sparkles className="w-3 h-3" /> Current Quest Details
                                  </div>
                                </div>
                            </h4>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1">
                                    <h5 className="font-bold text-gray-900 dark:text-white text-base leading-tight">{user.currentBookDetails.title}</h5>
                                    <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium mt-0.5">by {user.currentBookDetails.author}</p>
                                    <p className="mt-3 text-xs text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-3 italic">
                                        {user.currentBookDetails.summary}
                                    </p>
                                    
                                    {/* Quick Spotify Suggestion */}
                                    {user.currentBookDetails.spotifySearchQuery && (
                                       <div className="mt-4 p-2 bg-white/50 dark:bg-slate-900/50 rounded-xl border border-indigo-100 dark:border-indigo-800 flex items-center justify-between">
                                          <div className="flex items-center gap-2">
                                            <SpotifyPlayer query={user.currentBookDetails.spotifySearchQuery} />
                                          </div>
                                       </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* XP Bar */}
                <div className="w-full max-w-lg group relative cursor-help mt-6">
                    <div className="flex justify-between text-xs mb-1.5 font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        <span className="group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{t.xp}</span>
                        <span className="font-mono text-gray-600 dark:text-gray-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{currentLevelXp} / {xpPerLevel} XP</span>
                    </div>
                    <div className="h-3 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden border border-gray-200 dark:border-slate-700 shadow-inner relative">
                        {/* Shimmer effect on bar */}
                        <div className={`h-full bg-gradient-to-r ${theme.barColor} rounded-full transition-all duration-1000 relative overflow-hidden`} style={{ width: `${progressPercent}%` }}>
                            <div className="absolute inset-0 bg-white/30 w-full h-full animate-shimmer transform skew-x-12 origin-left"></div>
                        </div>
                    </div>
                    
                    {/* Tooltip for Total XP */}
                    <div className="absolute top-full right-0 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                        <div className="bg-gray-900 dark:bg-black text-white text-xs px-3 py-2 rounded-xl shadow-xl border border-gray-700 flex items-center gap-2 whitespace-nowrap">
                            <Trophy className="w-3.5 h-3.5 text-yellow-400" />
                            <span>{t.totalXP}: <span className="font-mono font-bold text-yellow-100">{user.xp}</span></span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-8 overflow-x-auto no-scrollbar pb-2">
            {[
                { id: 'books', label: t.books, icon: Book },
                { id: 'quests', label: t.quests, icon: Target },
                { id: 'history', label: t.tabHistory, icon: LayoutList },
                { id: 'passport', label: t.passport, icon: MapPin },
                { id: 'stickers', label: t.stickers, icon: Sparkles },
                { id: 'dna', label: t.dna, icon: Dna },
                { id: 'cinema', label: t.cinemaTab, icon: Clapperboard },
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap border ${
                        activeTab === tab.id
                        ? 'bg-gray-900 text-white border-gray-900 dark:bg-white dark:text-gray-900 dark:border-white shadow-md scale-105'
                        : 'bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 hover:border-gray-300 dark:hover:border-slate-600'
                    }`}
                >
                    <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-current' : 'opacity-70'}`} />
                    {tab.label}
                </button>
            ))}
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-slate-700">
        
        {/* Tab: BOOKS */}
        {activeTab === 'books' && (
            <div className="space-y-8 animate-slideUp">
                {/* Filter & Compare Toggle */}
                <div className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm py-2 flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Filter books..." 
                            value={bookFilter}
                            onChange={(e) => setBookFilter(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                    
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        {compareMode && selectedToCompare.length === 2 && (
                            <button 
                                onClick={handleStartComparison}
                                disabled={loadingDetails}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md animate-popIn disabled:opacity-50"
                            >
                                {loadingDetails ? <Loader2 className="w-3 h-3 animate-spin" /> : <Columns2 className="w-3 h-3" />}
                                Compare Now
                            </button>
                        )}
                        <button 
                            onClick={() => { setCompareMode(!compareMode); setSelectedToCompare([]); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                                compareMode 
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-900/30 dark:border-indigo-800' 
                                : 'bg-white border-gray-200 text-gray-500 dark:bg-slate-800 dark:border-slate-700'
                            }`}
                        >
                            <Scale className="w-3.5 h-3.5" />
                            {compareMode ? 'Exit Compare' : 'Compare Mode'}
                        </button>
                    </div>
                </div>

                {user.booksRead && user.booksRead.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
                        {user.booksRead
                            .filter(b => b && b.toLowerCase().includes(bookFilter.toLowerCase()))
                            .map((book, index) => (
                            <BookItem 
                                key={index} 
                                book={book} 
                                onOpenQuiz={onOpenQuiz}
                                onOpenReviews={onOpenReviews}
                                onOpenAdaptations={onOpenAdaptations}
                                onGenerateSticker={onGenerateSticker}
                                onDetails={handleBookClick}
                                compareMode={compareMode}
                                isSelected={selectedToCompare.includes(book)}
                                onToggleSelect={toggleCompareSelection}
                                t={t}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-center border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-3xl bg-gray-50/50 dark:bg-slate-800/50">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                            <BookOpen className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-1">{t.emptyShelf}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto mb-6">{t.emptyShelfSub}</p>
                        <button 
                            onClick={onStartReading}
                            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md"
                        >
                            {t.startReading}
                        </button>
                    </div>
                )}
            </div>
        )}

        {/* Tab: QUESTS (Leaderboard & Challenges) */}
        {activeTab === 'quests' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-slideUp">
                {/* Active Challenges */}
                <div className="lg:col-span-2 space-y-6">
                    <ActiveChallenges challenges={user.activeChallenges} language={language} />
                </div>

                {/* Leaderboard */}
                <div className="lg:col-span-1">
                    <Leaderboard currentUser={user} language={language} />
                </div>
            </div>
        )}

        {/* Tab: HISTORY */}
        {activeTab === 'history' && (
            <div className="max-w-3xl mx-auto space-y-4 animate-slideUp">
                {user.quizHistory && user.quizHistory.length > 0 ? (
                    user.quizHistory.filter(item => !!item).map((item) => (
                        <div key={item.id} className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 flex items-center justify-between shadow-sm hover:shadow-md transition-all group">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg border-2 ${
                                    item.score === item.totalQuestions 
                                    ? 'bg-yellow-50 border-yellow-200 text-yellow-600 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-400' 
                                    : 'bg-gray-50 border-gray-200 text-gray-600 dark:bg-slate-700 dark:border-slate-600 dark:text-gray-300'
                                }`}>
                                    {item.score}/{item.totalQuestions}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-white text-lg group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{item.bookTitle}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                            <Calendar className="w-3 h-3" /> {item.date}
                                        </span>
                                        <DifficultyBadge level={item.difficulty} />
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">+{item.xpEarned} XP</div>
                                <button 
                                    onClick={() => onOpenQuiz(item.bookTitle)}
                                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline mt-1"
                                >
                                    Retake
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-20 text-gray-400">
                        <p>{t.noHistory || "No history yet."}</p>
                    </div>
                )}
            </div>
        )}

        {/* Tab: PASSPORT */}
        {activeTab === 'passport' && (
            <div className="animate-slideUp">
                {user.visitedLocations && user.visitedLocations.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {user.visitedLocations.filter(l => !!l).map((loc) => (
                            <div key={loc.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm flex items-start gap-4 hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors">
                                <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                                    <PlaceIcon type={loc.type} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-white mb-1 leading-tight">{loc.name}</h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">{loc.address || "Unknown location"}</p>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 dark:bg-slate-700 text-[10px] font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wide">
                                        {loc.date}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-center border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-3xl bg-gray-50/50 dark:bg-slate-800/50">
                        <MapPin className="w-12 h-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">{t.noLocations}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t.noLocationsSub}</p>
                    </div>
                )}
            </div>
        )}

        {/* Tab: STICKERS */}
        {activeTab === 'stickers' && (
            <div className="animate-slideUp">
                {user.achievements && user.achievements.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {user.achievements.filter(a => !!a).map((ach) => (
                            <button
                                key={ach.id}
                                onClick={() => setSelectedAchievement(ach)}
                                className="relative aspect-square bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-4 flex flex-col items-center justify-center gap-3 hover:shadow-lg hover:scale-105 transition-all group"
                            >
                                {ach.isLoading ? (
                                    <div className="flex flex-col items-center">
                                        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
                                        <span className="text-[10px] font-bold text-indigo-500 animate-pulse">{t.stickerGenerating}</span>
                                    </div>
                                ) : ach.imageUrl ? (
                                    <img src={ach.imageUrl} alt={ach.title} className="w-24 h-24 object-contain drop-shadow-md group-hover:scale-110 transition-transform" />
                                ) : (
                                    <div className="w-20 h-20 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
                                        <Sparkles className="w-8 h-8 text-gray-300" />
                                    </div>
                                )}
                                <div className="text-center w-full">
                                    <p className="text-xs font-bold text-gray-800 dark:text-white truncate px-1">{ach.title}</p>
                                    <p className="text-[10px] text-gray-400">{ach.dateEarned}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 text-gray-400">
                        <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p>{t.emptyStickers}</p>
                    </div>
                )}
            </div>
        )}

        {/* Tab: DNA */}
        {activeTab === 'dna' && onUpdateDna && (
            <ReaderDna 
                booksRead={user.booksRead || []} 
                dnaSvg={user.readerDna} 
                onUpdateDna={onUpdateDna} 
                language={language}
            />
        )}

        {/* Tab: CINEMA */}
        {activeTab === 'cinema' && (
            <BookAdaptations initialBookTitle={user.currentTitle} language={language} variant="embedded" />
        )}

      </div>

      {/* MODAL: Book Details */}
      {selectedBook && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeModal}></div>
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg relative overflow-hidden flex flex-col max-h-[90vh] animate-popIn" ref={modalRef}>
                
                <button onClick={closeModal} className="absolute top-4 right-4 p-2 bg-black/10 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 rounded-full text-gray-800 dark:text-white transition-colors z-20">
                    <X className="w-5 h-5" />
                </button>

                <div className="relative h-48 bg-gray-200 dark:bg-slate-800 shrink-0">
                    {selectedBookCover ? (
                        <>
                            <div className="absolute inset-0 bg-black/30 z-10"></div>
                            <img src={selectedBookCover} className="w-full h-full object-cover blur-xl opacity-50" alt="" />
                            <div className="absolute -bottom-12 left-8 w-24 h-36 shadow-2xl z-20 rounded-lg overflow-hidden border-2 border-white dark:border-slate-700 bg-gray-100">
                                <img src={selectedBookCover} className="w-full h-full object-cover" alt={selectedBook} />
                            </div>
                        </>
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-indigo-100 dark:bg-indigo-900/30">
                            <BookOpen className="w-16 h-16 text-indigo-300" />
                        </div>
                    )}
                    
                    {/* Easter Egg Hidden Click Area */}
                    <div 
                        className="absolute top-4 left-4 w-8 h-8 cursor-help opacity-0 hover:opacity-100 transition-opacity z-30"
                        onClick={handleCollectEasterEgg}
                        title="???"
                    >
                        {easterEggVisible && !easterEggCollected && <Egg className="w-6 h-6 text-white drop-shadow-md animate-bounce" />}
                    </div>
                </div>

                <div className="pt-14 px-8 pb-8 flex-1 overflow-y-auto">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white leading-tight mb-1">{selectedBook}</h2>
                            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
                                <User className="w-4 h-4" />
                                {bookDetails?.author || t.fallback.unknownAuthor}
                            </div>
                        </div>
                        <button 
                            onClick={handleModalShare}
                            className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                        >
                            {modalCopied ? <Check className="w-5 h-5 text-green-500" /> : <Share2 className="w-5 h-5" />}
                        </button>
                    </div>

                    {loadingDetails ? (
                        <div className="space-y-4 py-4">
                            <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-full animate-pulse"></div>
                            <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-5/6 animate-pulse"></div>
                            <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-4/6 animate-pulse"></div>
                        </div>
                    ) : bookDetails ? (
                        <div className="space-y-6 animate-fadeIn">
                            {/* Genre and Year Badges */}
                            <div className="flex flex-wrap gap-3">
                                {bookDetails.genre && (
                                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-xs font-bold text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800/50">
                                        <Tag className="w-3 h-3" />
                                        {bookDetails.genre}
                                    </span>
                                )}
                                {bookDetails.publishedYear && (
                                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-xs font-bold text-amber-700 dark:text-amber-300 border border-amber-100 dark:border-amber-800/50">
                                        <Calendar className="w-3 h-3" />
                                        {bookDetails.publishedYear}
                                    </span>
                                )}
                            </div>
                            
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t.details.synopsis}</h4>
                                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm">
                                    {bookDetails.summary}
                                </p>
                            </div>

                            {/* Integrated Spotify Theme Player */}
                            {bookDetails.spotifySearchQuery && (
                                <SpotifyPlayer query={bookDetails.spotifySearchQuery} />
                            )}

                            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
                                <button 
                                    onClick={() => { closeModal(); onOpenQuiz(selectedBook); }}
                                    className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                                >
                                    <Trophy className="w-4 h-4" />
                                    {t.details.challengeBtn}
                                </button>
                                <button 
                                    onClick={() => { closeModal(); onOpenReviews(selectedBook); }}
                                    className="w-full py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-white rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
                                >
                                    <Newspaper className="w-4 h-4" />
                                    {t.details.reviewsBtn}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-400 italic">
                            {t.details.error}
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* MODAL: Comparison Results */}
      {compareResult && compareResult.length === 2 && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md" role="dialog">
              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-4xl relative overflow-hidden flex flex-col max-h-[90vh] animate-popIn border border-gray-200 dark:border-slate-800">
                  <header className="p-8 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-900">
                      <div>
                        <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">Literary Comparison</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Comparing two masters of the craft.</p>
                      </div>
                      <button onClick={closeModal} className="p-3 bg-gray-200 dark:bg-slate-800 rounded-full hover:bg-gray-300 dark:hover:bg-slate-700 transition-colors">
                          <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                      </button>
                  </header>

                  <div className="flex-1 overflow-y-auto p-8">
                      <div className="grid grid-cols-2 gap-8 md:gap-16">
                          {/* Book Covers & Titles */}
                          {compareResult.map((book, idx) => (
                              <div key={idx} className="flex flex-col items-center text-center">
                                  <div className="w-32 h-48 bg-gray-100 dark:bg-slate-800 rounded-xl shadow-xl border-2 border-white dark:border-slate-700 overflow-hidden mb-6">
                                      <img 
                                        src={`https://covers.openlibrary.org/b/title/${encodeURIComponent(book.title)}-L.jpg?default=false`} 
                                        className="w-full h-full object-cover" 
                                        alt={book.title} 
                                        onError={(e) => e.currentTarget.src = 'https://placehold.co/128x192?text=Cover'}
                                      />
                                  </div>
                                  <h3 className="text-xl font-serif font-bold text-gray-900 dark:text-white leading-tight mb-1">{book.title}</h3>
                              </div>
                          ))}

                          {/* Author Comparison */}
                          <div className="col-span-2 py-4 border-b border-gray-100 dark:border-slate-800">
                              <div className="flex items-center justify-center gap-2 mb-4">
                                  <User className="w-4 h-4 text-indigo-500" />
                                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Authors</span>
                              </div>
                              <div className="grid grid-cols-2 gap-8 text-center">
                                  {compareResult.map((book, idx) => (
                                      <p key={idx} className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{book.author}</p>
                                  ))}
                              </div>
                          </div>

                          {/* Genre Comparison */}
                          <div className="col-span-2 py-4 border-b border-gray-100 dark:border-slate-800">
                              <div className="flex items-center justify-center gap-2 mb-4">
                                  <Tag className="w-4 h-4 text-emerald-500" />
                                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Genres</span>
                              </div>
                              <div className="grid grid-cols-2 gap-8 text-center">
                                  {compareResult.map((book, idx) => (
                                      <div key={idx} className="flex justify-center">
                                          <span className="px-4 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full font-bold text-sm border border-emerald-100 dark:border-emerald-800">
                                              {book.genre}
                                          </span>
                                      </div>
                                  ))}
                              </div>
                          </div>

                          {/* Year Comparison */}
                          <div className="col-span-2 py-4">
                              <div className="flex items-center justify-center gap-2 mb-4">
                                  <Calendar className="w-4 h-4 text-amber-500" />
                                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Publication Years</span>
                              </div>
                              <div className="grid grid-cols-2 gap-8 text-center">
                                  {compareResult.map((book, idx) => (
                                      <p key={idx} className="text-3xl font-mono font-bold text-gray-800 dark:text-gray-200">{book.publishedYear}</p>
                                  ))}
                              </div>
                          </div>
                      </div>
                  </div>
                  
                  <footer className="p-6 bg-gray-50 dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 text-center">
                      <button 
                        onClick={() => { closeModal(); setCompareMode(false); setSelectedToCompare([]); }}
                        className="px-8 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full font-bold hover:scale-105 transition-transform"
                      >
                          Done Comparing
                      </button>
                  </footer>
              </div>
          </div>
      )}

      {/* MODAL: Achievement Details */}
      {selectedAchievement && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={closeModal}>
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl max-w-sm w-full text-center relative animate-popIn shadow-2xl border border-gray-100 dark:border-slate-800" onClick={e => e.stopPropagation()}>
                  <button onClick={closeModal} className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors">
                      <X className="w-5 h-5" />
                  </button>
                  
                  <div className="w-48 h-48 mx-auto mb-6 relative flex items-center justify-center">
                      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                      {selectedAchievement.imageUrl ? (
                          <img src={selectedAchievement.imageUrl} alt={selectedAchievement.title} className="w-full h-full object-contain relative z-10 drop-shadow-2xl transition-transform hover:scale-105 duration-500" />
                      ) : (
                          <div className="w-32 h-32 bg-gray-50 dark:bg-slate-800 rounded-full flex items-center justify-center relative z-10 border-4 border-white dark:border-slate-700 shadow-lg">
                              <Sparkles className="w-16 h-16 text-indigo-300" />
                          </div>
                      )}
                  </div>
                  
                  <h3 className="text-2xl font-serif font-bold text-gray-900 dark:text-white mb-3 leading-tight">{selectedAchievement.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 leading-relaxed px-2">{selectedAchievement.description}</p>
                  
                  <div className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 dark:bg-slate-800 rounded-xl text-xs font-bold text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-slate-700 mx-auto">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      Earned on {selectedAchievement.dateEarned}
                  </div>
              </div>
          </div>
      )}

      {/* Toast for Easter Egg */}
      {easterEggCollected && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white px-6 py-3 rounded-full shadow-2xl border border-amber-200 dark:border-amber-800/50 flex items-center gap-3 animate-bounce z-[110]">
              <Egg className="w-5 h-5 text-amber-500 fill-amber-500" />
              <span className="font-bold">{t.details.easterEggFound}</span>
          </div>
      )}
    </div>
  );
};
