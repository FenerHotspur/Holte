
import React, { useState, useEffect } from 'react';
import { UserProfile, Language, ReaderPersona } from '../types';
import { translations } from '../translations';
import { generateReaderPersona } from '../services/geminiService';
import { playSound } from '../utils/soundEffects';
import { BookOpen, Heart, Target, Check, ArrowRight, Sparkles, Zap, Feather, Hash, Book, Globe, Ghost, Search, Crown, Smile } from 'lucide-react';

interface Props {
  onComplete: (preferences: { genres: string[], goal: number, favorite: string, persona: ReaderPersona }) => void;
  language: Language;
  username: string;
}

export const Onboarding: React.FC<Props> = ({ onComplete, language, username }) => {
  const [step, setStep] = useState(0);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [goal, setGoal] = useState(12);
  const [favoriteBook, setFavoriteBook] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [persona, setPersona] = useState<ReaderPersona | null>(null);

  // Safer translation retrieval
  const getTranslations = () => {
      // Try target language
      const target = translations[language]?.onboarding;
      if (target) return target;
      
      // Try fallback English
      const fallback = translations['en']?.onboarding;
      if (fallback) return fallback;

      // Emergency hardcoded fallback
      return {
        step1Title: "What sparks your imagination?",
        step1Sub: "Select the genres you enjoy.",
        step2Title: "Set a Yearly Goal",
        step2Sub: "How many books do you want to conquer?",
        step3Title: "Your Anchor Book",
        step3Sub: "Name one book that defines your taste.",
        step3Placeholder: "e.g. The Alchemist",
        processing: "Consulting the Oracle...",
        welcome: "Welcome, traveler.",
        persona: "Your Reader Persona",
        continue: "Enter BiblioQuest",
        next: "Next",
        finish: "Complete Setup",
        genres: {
            Fantasy: "Fantasy",
            SciFi: "Sci-Fi",
            Mystery: "Mystery",
            Romance: "Romance",
            Thriller: "Thriller",
            NonFiction: "Non-Fiction",
            History: "History",
            Horror: "Horror",
            Classics: "Classics",
            YoungAdult: "Young Adult"
        }
      };
  };

  const t = getTranslations();
  // Ensure genres object exists even if t comes from somewhere incomplete
  const genresList = t.genres || {};

  const genres = [
    { id: 'Fantasy', icon: Crown, color: 'text-purple-500', bg: 'bg-purple-50 border-purple-200' },
    { id: 'SciFi', icon: Zap, color: 'text-blue-500', bg: 'bg-blue-50 border-blue-200' },
    { id: 'Mystery', icon: Search, color: 'text-indigo-500', bg: 'bg-indigo-50 border-indigo-200' },
    { id: 'Romance', icon: Heart, color: 'text-pink-500', bg: 'bg-pink-50 border-pink-200' },
    { id: 'Thriller', icon: Hash, color: 'text-red-500', bg: 'bg-red-50 border-red-200' },
    { id: 'NonFiction', icon: Globe, color: 'text-emerald-500', bg: 'bg-emerald-50 border-emerald-200' },
    { id: 'History', icon: Book, color: 'text-amber-500', bg: 'bg-amber-50 border-amber-200' },
    { id: 'Horror', icon: Ghost, color: 'text-stone-500', bg: 'bg-stone-50 border-stone-200' },
    { id: 'Classics', icon: Feather, color: 'text-orange-500', bg: 'bg-orange-50 border-orange-200' },
    { id: 'YoungAdult', icon: Smile, color: 'text-cyan-500', bg: 'bg-cyan-50 border-cyan-200' },
  ];

  const toggleGenre = (id: string) => {
    setSelectedGenres(prev => 
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
    playSound('click');
  };

  const nextStep = () => {
    playSound('page-turn');
    setStep(prev => prev + 1);
  };

  const finish = async () => {
    setIsProcessing(true);
    nextStep(); // Move to processing screen
    
    try {
        const generatedPersona = await generateReaderPersona(selectedGenres, favoriteBook, language);
        setPersona(generatedPersona);
        playSound('complete');
    } catch (e) {
        setPersona({
            title: "The Unwritten",
            description: "A story yet to be told.",
            archetype: "Novice"
        });
    } finally {
        setIsProcessing(false);
    }
  };

  const handleFinalComplete = () => {
      if (persona) {
          onComplete({
              genres: selectedGenres,
              goal: goal,
              favorite: favoriteBook,
              persona: persona
          });
      }
  };

  const ProgressBar = () => (
      <div className="flex gap-2 mb-8 justify-center">
          {[0, 1, 2].map(i => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= step ? 'w-8 bg-indigo-600' : 'w-2 bg-gray-200'}`}></div>
          ))}
      </div>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#fafafa] dark:bg-slate-950 p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-400/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-rose-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/50 dark:border-slate-800 p-8 md:p-10 relative overflow-hidden transition-all duration-500 min-h-[500px] flex flex-col">
        
        {step < 3 && <ProgressBar />}

        {/* STEP 1: GENRES */}
        {step === 0 && (
            <div className="flex-1 flex flex-col animate-fadeIn">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">{t.step1Title}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{t.step1Sub}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8 flex-1 content-start">
                    {genres.map(genre => {
                        const isSelected = selectedGenres.includes(genre.id);
                        return (
                            <button
                                key={genre.id}
                                onClick={() => toggleGenre(genre.id)}
                                className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 group relative overflow-hidden ${
                                    isSelected 
                                    ? `${genre.bg} ${genre.color} border-current shadow-sm scale-105` 
                                    : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 text-gray-400 hover:border-gray-200 dark:hover:border-slate-600'
                                }`}
                            >
                                <genre.icon className={`w-6 h-6 transition-transform ${isSelected ? 'scale-110' : 'group-hover:scale-110'}`} />
                                <span className="text-xs font-bold">{(genresList as any)[genre.id] || genre.id}</span>
                                {isSelected && <div className="absolute top-2 right-2 w-2 h-2 bg-current rounded-full"></div>}
                            </button>
                        );
                    })}
                </div>

                <button 
                    onClick={nextStep}
                    disabled={selectedGenres.length === 0}
                    className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                    {t.next} <ArrowRight className="w-5 h-5" />
                </button>
            </div>
        )}

        {/* STEP 2: GOAL */}
        {step === 1 && (
            <div className="flex-1 flex flex-col animate-slideLeft text-center">
                <div className="mb-12">
                    <h2 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">{t.step2Title}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{t.step2Sub}</p>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center mb-12">
                    <div className="relative w-48 h-48 flex items-center justify-center mb-8">
                        <div className="absolute inset-0 bg-indigo-50 dark:bg-indigo-900/20 rounded-full animate-pulse"></div>
                        <div className="text-6xl font-black text-indigo-600 dark:text-indigo-400 font-mono z-10">{goal}</div>
                        <BookOpen className="absolute bottom-8 right-10 w-8 h-8 text-indigo-400" />
                    </div>
                    
                    <input 
                        type="range" 
                        min="1" 
                        max="100" 
                        value={goal} 
                        onChange={(e) => setGoal(parseInt(e.target.value))}
                        className="w-full max-w-sm h-3 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between w-full max-w-sm mt-2 text-xs font-bold text-gray-400 uppercase">
                        <span>1 Book</span>
                        <span>100 Books</span>
                    </div>
                </div>

                <button 
                    onClick={nextStep}
                    className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                    {t.next} <ArrowRight className="w-5 h-5" />
                </button>
            </div>
        )}

        {/* STEP 3: FAVORITE BOOK */}
        {step === 2 && (
            <div className="flex-1 flex flex-col animate-slideLeft">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">{t.step3Title}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{t.step3Sub}</p>
                </div>

                <div className="flex-1 flex flex-col justify-center mb-8">
                    <div className="relative group">
                        <Heart className="absolute left-5 top-5 w-6 h-6 text-rose-400 animate-pulse" />
                        <input 
                            type="text"
                            value={favoriteBook}
                            onChange={(e) => setFavoriteBook(e.target.value)}
                            placeholder={t.step3Placeholder}
                            className="w-full bg-white dark:bg-slate-800 border-2 border-gray-100 dark:border-slate-700 rounded-2xl py-5 pl-16 pr-6 text-xl font-serif outline-none focus:border-rose-300 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-900/20 transition-all placeholder:text-gray-300"
                            autoFocus
                        />
                    </div>
                </div>

                <button 
                    onClick={finish}
                    disabled={!favoriteBook.trim()}
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                    {t.finish} <Sparkles className="w-5 h-5" />
                </button>
            </div>
        )}

        {/* STEP 4: PROCESSING / RESULT */}
        {step === 3 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center animate-fadeIn">
                {isProcessing ? (
                    <>
                        <div className="w-24 h-24 relative mb-8">
                            <div className="absolute inset-0 border-4 border-indigo-100 dark:border-slate-700 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                            <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-indigo-600 animate-pulse" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white animate-pulse">{t.processing}</h3>
                    </>
                ) : (
                    <>
                        <div className="w-24 h-24 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-6 animate-popIn shadow-lg">
                            <Crown className="w-12 h-12 text-amber-600 dark:text-amber-400" />
                        </div>
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">{t.welcome} {username}</p>
                        <h2 className="text-4xl font-serif font-bold text-gray-900 dark:text-white mb-4 leading-tight">{persona?.title}</h2>
                        <div className="bg-gray-50 dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 max-w-sm mx-auto mb-8">
                            <p className="text-gray-600 dark:text-gray-300 italic font-serif">"{persona?.description}"</p>
                            <div className="mt-4 text-xs font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 inline-block px-3 py-1 rounded-full uppercase tracking-wide">
                                {t.persona}: {persona?.archetype}
                            </div>
                        </div>
                        <button 
                            onClick={handleFinalComplete}
                            className="w-full py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold text-lg hover:scale-[1.02] transition-all shadow-xl"
                        >
                            {t.continue}
                        </button>
                    </>
                )}
            </div>
        )}

      </div>
    </div>
  );
};

export default Onboarding;
