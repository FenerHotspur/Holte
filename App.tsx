
import React, { useState, useEffect, useMemo } from 'react';
import { AppView, UserProfile as UserProfileType, Language, VisitedLocation, Achievement, QuizDifficulty, AuthProvider, ReaderPersona, Shelf, ThemeConfig, AppSettings } from './types';
import BookWorldMap from './components/BookWorldMap';
import LibraryFinder from './components/LibraryFinder';
import Quiz from './components/Quiz';
import { UserProfile } from './components/UserProfile';
import BookReviews from './components/BookReviews';
import CharacterSalon from './components/CharacterSalon';
import BookAdaptations from './components/BookAdaptations';
import CommunityChat from './components/CommunityChat';
import ShelfOrganizer from './components/ShelfOrganizer';
import LoginScreen from './components/LoginScreen';
import { OrientationFilm } from './components/OrientationFilm';
import { Onboarding } from './components/Onboarding';
import { LanguageSelector } from './components/LanguageSelector';
import { SettingsPanel } from './components/SettingsPanel';
import Marginalia from './components/Marginalia';
import ScavengerHunt from './components/ScavengerHunt';
const EbookReader = React.lazy(() => import('./components/EbookReader'));
import { AI_BUSY_EVENT } from './services/aiClient';
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary';
import { translations } from './translations';
import { generateSticker, getBookDetails } from './services/geminiService';
import { authService } from './services/authService';
import { playSound } from './utils/soundEffects';
import { getThemeForBook, THEMES } from './utils/themeHelper';
import { Map, BookOpen, Library, LayoutDashboard, Trophy, Flame, User, Newspaper, Feather, Clapperboard, ChevronRight, Sparkles, X, Settings, Box, ScanLine, PenTool, WifiOff, MessageSquare, Menu, BookMarked, KeyRound } from 'lucide-react';

function App() {
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [user, setUser] = useState<UserProfileType | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [contextBook, setContextBook] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    soundEnabled: true,
    themeOverride: 'auto'
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOrientation, setShowOrientation] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [aiBusy, setAiBusy] = useState(0);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  const currentTheme = useMemo(() => {
    if (appSettings.themeOverride !== 'auto') return THEMES[appSettings.themeOverride];
    return getThemeForBook(user?.currentBookDetails);
  }, [user?.currentBookDetails, appSettings.themeOverride]);

  const safeLanguage = (['en', 'tr', 'da'].includes(language) ? language : 'en') as Language;
  const t = translations[safeLanguage] || translations['en'];

  const navItems = [
    { view: AppView.DASHBOARD, label: t.nav?.dashboard, icon: LayoutDashboard },
    { view: AppView.READER, label: ({ en: 'Reader', tr: 'Okuyucu', da: 'Læser' } as any)[safeLanguage], icon: BookMarked },
    { view: AppView.QUIZ, label: t.nav?.challenge, icon: Trophy },
    { view: AppView.SHELF, label: t.nav?.shelf, icon: Box },
    { view: AppView.MAP, label: t.nav?.atlas, icon: Map },
    { view: AppView.LIBRARY, label: t.nav?.libraries, icon: Library },
    { view: AppView.SCAVENGER, label: t.nav?.scavenger, icon: ScanLine },
    { view: AppView.MARGINALIA, label: t.nav?.marginalia, icon: PenTool },
    { view: AppView.REVIEWS, label: t.nav?.reviews, icon: Newspaper },
    { view: AppView.SALON, label: t.nav?.salon, icon: Feather },
    { view: AppView.CINEMA, label: t.nav?.cinema, icon: Clapperboard },
    { view: AppView.COMMUNITY, label: t.nav?.community, icon: MessageSquare },
    { view: AppView.PROFILE, label: t.nav?.profile, icon: User },
  ];

  useEffect(() => {
    const initApp = async () => {
      try {
        const storedLang = localStorage.getItem('biblioquest_language');
        if (storedLang && ['en', 'tr', 'da'].includes(storedLang)) setLanguage(storedLang as Language);
        else setShowLanguageSelector(true);

        if (localStorage.getItem('biblioquest_theme') === 'dark') setIsDarkMode(true);

        const existingUser = authService.validateAndRepairState();
        if (existingUser) {
          setUser(existingUser);
          setAppSettings(existingUser.settings || { soundEnabled: true, themeOverride: 'auto' });
          if (!localStorage.getItem('biblioquest_onboarding_complete')) setShowOnboarding(true);
        }
        if (!localStorage.getItem('biblioquest_orientation_seen')) setShowOrientation(true);
      } catch (e) {
        console.error("Init error", e);
      } finally {
        setIsLoadingUser(false);
      }
    };
    initApp();
    const onAiBusy = (e: Event) => setAiBusy((e as CustomEvent).detail || 0);
    window.addEventListener(AI_BUSY_EVENT, onAiBusy);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener(AI_BUSY_EVENT, onAiBusy);
    };
  }, []);

  useEffect(() => {
    if (user) authService.saveUserData({ ...user, settings: appSettings });
  }, [user, appSettings]);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const handleLogin = async (provider: AuthProvider) => {
    setIsAuthenticating(true);
    playSound('click');
    try {
      const loggedInUser = await authService.login(provider);
      setUser(loggedInUser);
      if (!localStorage.getItem('biblioquest_orientation_seen')) setShowOrientation(true);
      else if (!localStorage.getItem('biblioquest_onboarding_complete')) setShowOnboarding(true);
      showNotification(`Welcome back, ${loggedInUser.name}!`, 'success');
    } catch (error) {
      showNotification('Login failed.', 'info');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleOrientationComplete = () => {
    localStorage.setItem('biblioquest_orientation_seen', 'true');
    setShowOrientation(false);
    if (!localStorage.getItem('biblioquest_onboarding_complete')) setShowOnboarding(true);
  };

  const handleOnboardingComplete = (prefs: { genres: string[], goal: number, favorite: string, persona: ReaderPersona }) => {
    setUser(prev => prev ? ({
      ...prev,
      preferences: { genres: prefs.genres, yearlyGoal: prefs.goal, favoriteBook: prefs.favorite },
      persona: prefs.persona,
      xp: (prev.xp || 0) + 200
    }) : null);
    localStorage.setItem('biblioquest_onboarding_complete', 'true');
    setShowOnboarding(false);
  };

  const showNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const navigateTo = (view: AppView, bookContext: string | null = null) => {
    playSound('page-turn');
    setCurrentView(view);
    setContextBook(bookContext);
    setIsMobileMenuOpen(false);
    if (bookContext) handleTitleSelect(bookContext);
  };

  const handleTitleSelect = async (title: string) => {
    setUser(prev => prev ? ({ ...prev, currentTitle: title }) : null);
    const details = await getBookDetails(title, safeLanguage);
    if (details) setUser(prev => prev ? ({ ...prev, currentBookDetails: details }) : null);
  };

  const handleBookOpened = (title: string, _author: string) => {
    setUser(prev => prev ? ({ ...prev, booksRead: Array.from(new Set([...(prev.booksRead || []), title])) }) : null);
    setContextBook(title);
    handleTitleSelect(title);
  };

  const handleQuizComplete = async (data: { xp: number, bookTitle: string, difficulty: QuizDifficulty, score: number, totalQuestions: number }) => {
    if (!user) return;
    const { xp, bookTitle, difficulty, score, totalQuestions } = data;
    const newXp = (user.xp || 0) + xp;
    const newLevel = Math.floor(newXp / 300) + 1;
    const achievementId = Date.now().toString();
    const rewardTitle = `${bookTitle} Expert`;
    
    setUser(prev => prev ? ({
      ...prev,
      xp: newXp,
      level: newLevel,
      booksRead: Array.from(new Set([...(prev.booksRead || []), bookTitle])),
      quizHistory: [{ id: Date.now().toString(), bookTitle, difficulty, score, totalQuestions, xpEarned: xp, date: new Date().toLocaleDateString() }, ...(prev.quizHistory || [])],
      achievements: [{ id: achievementId, title: rewardTitle, description: `Mastered ${bookTitle}`, dateEarned: new Date().toLocaleDateString(), isLoading: true }, ...(prev.achievements || [])]
    }) : null);

    const stickerUrl = await generateSticker(`the essence of the book ${bookTitle}`);
    if (stickerUrl) {
      setUser(prev => prev ? ({
        ...prev,
        achievements: (prev.achievements || []).map(a => a.id === achievementId ? { ...a, imageUrl: stickerUrl, isLoading: false } : a)
      }) : null);
    }
  };

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  if (isLoadingUser) return <div className="h-screen flex items-center justify-center"><Sparkles className="animate-spin" /></div>;

  return (
    <GlobalErrorBoundary>
      <div className={`flex h-screen ${currentTheme.bg} ${currentTheme.text} ${currentTheme.font} overflow-hidden relative`}>
        <div className={`absolute inset-0 pointer-events-none opacity-20 ${currentTheme.pattern}`}></div>
        {!isOnline && <div className="fixed top-0 inset-x-0 z-[300] bg-red-500 text-white text-xs py-1 text-center font-bold flex justify-center items-center gap-2"><WifiOff size={12}/> Offline Mode</div>}
        {showLanguageSelector && <LanguageSelector onSelect={(l) => { setLanguage(l); localStorage.setItem('biblioquest_language', l); setShowLanguageSelector(false); }} />}
        {!showLanguageSelector && showOrientation && <OrientationFilm onComplete={handleOrientationComplete} />}
        {!showLanguageSelector && showOnboarding && !showOrientation && <Onboarding onComplete={handleOnboardingComplete} language={safeLanguage} username={user?.name || 'Reader'} />}
        
        <SettingsPanel isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} language={safeLanguage} onLanguageChange={(l) => { setLanguage(l); localStorage.setItem('biblioquest_language', l); }} isDarkMode={isDarkMode} onDarkModeToggle={toggleDarkMode} settings={appSettings} onSettingsChange={setAppSettings} />

        {aiBusy > 0 && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[260] flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 text-white text-xs font-bold shadow-xl">
            <Sparkles size={14} className="animate-spin" />
            {({ en: 'AI is thinking… (free service, may take up to a minute)', tr: 'Yapay zekâ düşünüyor… (ücretsiz servis, bir dakikayı bulabilir)', da: 'AI tænker… (gratis tjeneste, kan tage op til et minut)' } as any)[safeLanguage]}
            {aiBusy > 1 ? ` · ${aiBusy}` : ''}
          </div>
        )}
        {notification && (
          <div className="fixed top-6 right-6 z-[250] animate-slideInLeft">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-2xl border border-indigo-100 flex items-center gap-3">
              <Sparkles className="text-indigo-500" /> <span className="font-bold">{notification.message}</span>
            </div>
          </div>
        )}

        {!user ? <LoginScreen onLogin={handleLogin} loading={isAuthenticating} /> : (
          <>
            <aside className={`hidden md:flex flex-col w-72 ${currentTheme.surface} border-r ${currentTheme.border} h-full z-20 shadow-sm`}>
              <div className="p-8 flex items-center gap-3 cursor-pointer" onClick={() => navigateTo(AppView.DASHBOARD)}>
                <BookOpen className="text-indigo-600" size={32} />
                <h1 className="text-2xl font-serif font-bold">Hol<span className="text-emerald-600">te</span></h1>
              </div>
              <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                {navItems.map(item => (
                  <button key={item.view} onClick={() => navigateTo(item.view)} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${currentView === item.view ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-100'}`}>
                    <item.icon size={20} /> <span className="font-bold text-sm">{item.label}</span>
                  </button>
                ))}
              </nav>
              <div className="p-4 border-t">
                <button onClick={() => setIsSettingsOpen(true)} className="w-full flex items-center justify-center gap-2 p-3 bg-gray-100 dark:bg-slate-800 rounded-xl font-bold text-sm">
                  <Settings size={16} /> App Settings
                </button>
              </div>
            </aside>
            {/* Mobile top bar + drawer */}
            <div className={`md:hidden fixed top-0 inset-x-0 z-40 h-14 flex items-center justify-between px-4 ${currentTheme.surface} border-b ${currentTheme.border}`} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
              <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 -ml-2" aria-label="Menu"><Menu size={24} /></button>
              <div className="flex items-center gap-2 font-serif font-bold text-lg" onClick={() => navigateTo(AppView.DASHBOARD)}>
                <BookOpen className="text-indigo-600" size={22} /> Hol<span className="text-emerald-600 -ml-2">te</span>
              </div>
              <button onClick={() => setIsSettingsOpen(true)} className="p-2 -mr-2" aria-label="Settings"><Settings size={22} /></button>
            </div>
            {isMobileMenuOpen && (
              <div className="md:hidden fixed inset-0 z-[150] flex">
                <div className="absolute inset-0 bg-black/40" onClick={() => setIsMobileMenuOpen(false)} />
                <div className={`relative w-72 max-w-[80%] h-full ${currentTheme.surface} shadow-2xl flex flex-col animate-fadeIn`} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                  <div className="p-5 flex items-center justify-between border-b">
                    <span className="font-serif font-bold text-xl">Hol<span className="text-emerald-600">te</span></span>
                    <button onClick={() => setIsMobileMenuOpen(false)}><X size={22} /></button>
                  </div>
                  <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                    {navItems.map(item => (
                      <button key={item.view} onClick={() => navigateTo(item.view)} className={`w-full flex items-center gap-3 p-3 rounded-xl ${currentView === item.view ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                        <item.icon size={20} /> <span className="font-bold text-sm">{item.label}</span>
                      </button>
                    ))}
                  </nav>
                </div>
              </div>
            )}
            <main className="flex-1 overflow-hidden relative">
              <div className="h-full p-4 pt-[4.5rem] md:p-8">
                {currentView === AppView.DASHBOARD && (
                  <div className="h-full overflow-y-auto space-y-8 animate-fadeIn">
                    <header>
                      <h2 className="text-4xl font-serif font-bold">Hello, {user.name}</h2>
                      <p className="text-gray-500">Lvl {user.level} • {user.xp} XP</p>
                    </header>
                    <div onClick={() => navigateTo(AppView.READER)} className="p-6 md:p-8 rounded-3xl text-white shadow-xl cursor-pointer hover:scale-[1.01] transition-transform bg-gradient-to-br from-slate-800 to-indigo-900 flex items-center gap-5">
                      <BookMarked size={48} className="opacity-60 shrink-0" />
                      <div>
                        <h3 className="text-2xl font-bold">{({ en: 'Continue reading', tr: 'Okumaya devam et', da: 'Læs videre' } as any)[safeLanguage]}</h3>
                        <p className="opacity-80 text-sm">{user.currentTitle ? user.currentTitle : ({ en: 'Open an EPUB, PDF or a free classic.', tr: 'Bir EPUB, PDF ya da ücretsiz bir klasik aç.', da: 'Åbn en EPUB, PDF eller en gratis klassiker.' } as any)[safeLanguage]}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div onClick={() => navigateTo(AppView.QUIZ)} className="bg-indigo-600 p-8 rounded-3xl text-white shadow-xl cursor-pointer hover:scale-[1.02] transition-transform">
                        <Trophy size={48} className="mb-4 opacity-50" />
                        <h3 className="text-2xl font-bold">Daily Challenge</h3>
                        <p className="opacity-80">Test your knowledge and level up.</p>
                      </div>
                      <div onClick={() => navigateTo(AppView.SHELF)} className="bg-white dark:bg-slate-800 p-8 rounded-3xl border shadow-sm cursor-pointer hover:border-indigo-300">
                        <Box size={48} className="mb-4 text-indigo-500 opacity-50" />
                        <h3 className="text-2xl font-bold">My Library</h3>
                        <p className="text-gray-500">{(user.booksRead || []).length} books collected.</p>
                      </div>
                      <div onClick={() => navigateTo(AppView.MAP)} className="bg-white dark:bg-slate-800 p-8 rounded-3xl border shadow-sm cursor-pointer hover:border-indigo-300">
                        <Map size={48} className="mb-4 text-indigo-500 opacity-50" />
                        <h3 className="text-2xl font-bold">Literary Atlas</h3>
                        <p className="text-gray-500">{(user.visitedLocations || []).length} sites visited.</p>
                      </div>
                    </div>
                  </div>
                )}
                {currentView === AppView.READER && <React.Suspense fallback={<div className="h-full flex items-center justify-center"><Sparkles className="animate-spin" /></div>}><EbookReader language={safeLanguage} onBookOpened={handleBookOpened} onOpenFeature={(v, title) => navigateTo(v, title)} /></React.Suspense>}
                {currentView === AppView.MAP && <BookWorldMap bookTitle={contextBook || user.currentTitle} language={safeLanguage} isDarkMode={isDarkMode} />}
                {currentView === AppView.LIBRARY && <LibraryFinder language={safeLanguage} />}
                {currentView === AppView.QUIZ && <Quiz onComplete={handleQuizComplete} language={safeLanguage} initialBookTitle={contextBook || undefined} />}
                {currentView === AppView.SHELF && <ShelfOrganizer user={user} onUpdateShelves={(s) => setUser({...user, shelves: s})} language={safeLanguage} onOpenQuiz={(b) => navigateTo(AppView.QUIZ, b)} />}
                {currentView === AppView.SCAVENGER && <ScavengerHunt onComplete={(xp) => handleQuizComplete({xp, bookTitle: 'Scavenger Hunt', difficulty: 'Medium', score: 1, totalQuestions: 1})} language={safeLanguage} />}
                {currentView === AppView.PROFILE && <UserProfile user={user} onUpdateTitle={(t) => setUser({...user, currentTitle: t})} onUpdateAvatar={(a) => setUser({...user, avatar: a})} language={safeLanguage} onLogout={handleLogout} onStartReading={() => navigateTo(AppView.QUIZ)} onOpenQuiz={(b) => navigateTo(AppView.QUIZ, b)} onOpenReviews={(b) => navigateTo(AppView.REVIEWS, b)} onOpenAdaptations={(b) => navigateTo(AppView.CINEMA, b)} onGenerateSticker={(b) => {}} />}
                {currentView === AppView.MARGINALIA && <Marginalia user={user} initialBookTitle={contextBook || user.currentTitle || "Dune"} language={safeLanguage} />}
                {currentView === AppView.REVIEWS && <BookReviews initialBookTitle={contextBook || user.currentTitle} language={safeLanguage} />}
                {currentView === AppView.CINEMA && <BookAdaptations initialBookTitle={contextBook || user.currentTitle} language={safeLanguage} />}
                {currentView === AppView.SALON && <CharacterSalon booksRead={user.booksRead} onNavigateToChallenge={() => navigateTo(AppView.QUIZ)} language={safeLanguage} />}
                {currentView === AppView.COMMUNITY && <CommunityChat user={user} language={safeLanguage} />}
              </div>
            </main>
          </>
        )}
      </div>
    </GlobalErrorBoundary>
  );
}

export default App;
