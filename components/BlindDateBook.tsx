
import React, { useState, useEffect } from 'react';
import { BlindBook, Language } from '../types';
import { generateBlindBook } from '../services/geminiService';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Heart, X, BookOpen, Plus, Check } from 'lucide-react';

interface Props {
  onComplete: (xp: number) => void;
  onAddToWishlist: (bookTitle: string) => void;
  language: Language;
}

const BlindDateBook: React.FC<Props> = ({ onComplete, onAddToWishlist, language }) => {
  const [loading, setLoading] = useState(true);
  const [currentBook, setCurrentBook] = useState<BlindBook | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const t = translations[language].blindDate;

  useEffect(() => {
    loadNextBook();
  }, []);

  const loadNextBook = async () => {
    setLoading(true);
    setRevealed(false);
    setIsAdded(false);
    try {
        const book = await generateBlindBook(language);
        setCurrentBook(book);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  const handlePass = () => {
    playSound('page-turn');
    loadNextBook();
  };

  const handleReveal = () => {
    playSound('correct');
    setRevealed(true);
    onComplete(10); // Small XP for exploring
  };

  const handleAdd = () => {
      if (currentBook && !isAdded) {
          onAddToWishlist(currentBook.title);
          setIsAdded(true);
          playSound('click');
      }
  };

  if (loading || !currentBook) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
              <p className="text-gray-500 font-bold">{t.loading}</p>
          </div>
      );
  }

  return (
    <div className="h-full flex flex-col max-w-md mx-auto p-4">
        <div className="text-center mb-6">
            <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
        </div>

        <div className="flex-1 relative perspective-[1000px]">
            <div className={`w-full h-full bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-700 p-8 flex flex-col text-center transition-transform duration-500 ${revealed ? 'rotate-y-180' : ''}`} style={{ transformStyle: 'preserve-3d' }}>
                
                {/* Front Side (Blind) */}
                <div className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-8">
                    <div className="w-24 h-24 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-6 text-gray-400">
                        <BookOpen className="w-10 h-10" />
                    </div>
                    <p className="text-xl font-serif font-medium text-gray-800 dark:text-white mb-6 leading-relaxed">
                        "{currentBook.synopsis}"
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center mb-8">
                        {currentBook.tags.map(tag => (
                            <span key={tag} className="text-xs font-bold bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full">
                                {tag}
                            </span>
                        ))}
                    </div>
                    
                    <div className="mt-auto flex gap-4 w-full">
                        <button onClick={handlePass} className="flex-1 py-3 rounded-xl border-2 border-gray-200 dark:border-slate-600 text-gray-500 font-bold hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
                            <X className="w-5 h-5" /> {t.pass}
                        </button>
                        <button onClick={handleReveal} className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-md">
                            <Heart className="w-5 h-5" /> {t.reveal}
                        </button>
                    </div>
                </div>

                {/* Back Side (Revealed) */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 flex flex-col items-center justify-center p-8 bg-indigo-50 dark:bg-slate-900 rounded-3xl">
                     <div className="w-32 h-48 bg-gray-200 dark:bg-slate-700 mb-6 shadow-lg rounded-lg overflow-hidden">
                        {currentBook.coverUrl && <img src={currentBook.coverUrl} alt="Cover" className="w-full h-full object-cover" />}
                     </div>
                     <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{currentBook.title}</h3>
                     <p className="text-indigo-600 dark:text-indigo-400 font-medium mb-8">{currentBook.author}</p>
                     
                     <div className="flex flex-col gap-3 w-full">
                        <button 
                            onClick={handleAdd}
                            disabled={isAdded}
                            className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors ${
                                isAdded 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                            }`}
                        >
                            {isAdded ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                            {isAdded ? t.added : t.addToWishlist}
                        </button>
                        <button 
                            onClick={loadNextBook}
                            className="w-full py-3 text-gray-500 font-bold hover:text-gray-800 dark:hover:text-white"
                        >
                            {t.next}
                        </button>
                     </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default BlindDateBook;
