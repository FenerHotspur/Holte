
import React, { useState, useEffect } from 'react';
import { ShelfieGameData, Language } from '../types';
import { generateShelfieGame } from '../services/geminiService';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Book, RefreshCw, BrainCircuit, CheckCircle, XCircle, User, Library } from 'lucide-react';

interface Props {
  onComplete: (xp: number) => void;
  language: Language;
}

const ShelfiePsychoanalysis: React.FC<Props> = ({ onComplete, language }) => {
  const [gameData, setGameData] = useState<ShelfieGameData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | null>(null);
  const [showResult, setShowResult] = useState(false);

  const t = translations[language].shelfie;

  useEffect(() => {
    loadGame();
  }, []);

  const loadGame = async () => {
    setLoading(true);
    setSelectedOption(null);
    setShowResult(false);
    const data = await generateShelfieGame(language);
    setGameData(data);
    setLoading(false);
  };

  const handleVote = (option: 'A' | 'B') => {
    if (showResult) return;
    
    setSelectedOption(option);
    setShowResult(true);
    
    if (option === gameData?.correctOption) {
        playSound('correct');
        onComplete(100);
    } else {
        playSound('incorrect');
    }
  };

  if (loading) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <RefreshCw className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
              <p className="text-gray-500 font-bold animate-pulse">{t.loading}</p>
          </div>
      );
  }

  if (!gameData) return null;

  return (
    <div className="h-full flex flex-col max-w-xl mx-auto p-4">
        <div className="text-center mb-6">
            <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
        </div>

        {/* The Shelfie */}
        <div className="flex-1 flex flex-col items-center justify-center relative mb-8">
            <div className="bg-amber-100 dark:bg-slate-800 p-6 rounded-2xl shadow-lg border-4 border-amber-800 dark:border-slate-600 relative max-w-sm w-full transform hover:rotate-1 transition-transform duration-500">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 px-4 py-1 rounded-full border border-gray-200 dark:border-slate-700 shadow-sm z-10">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500">
                        <User className="w-3 h-3" />
                        {t.anonymous}
                    </div>
                </div>

                <div className="flex flex-col-reverse gap-1 mt-2">
                    {gameData.books.map((book, i) => {
                        // Randomize spine colors for visual variety
                        const colors = [
                            'bg-red-700 border-red-800', 
                            'bg-blue-800 border-blue-900', 
                            'bg-green-800 border-green-900', 
                            'bg-yellow-700 border-yellow-800', 
                            'bg-purple-800 border-purple-900',
                            'bg-slate-700 border-slate-800'
                        ];
                        const colorClass = colors[book.length % colors.length];
                        
                        return (
                            <div key={i} className={`h-12 ${colorClass} rounded-md border-l-4 border-b-2 shadow-sm flex items-center px-3 relative group`}>
                                <span className="text-white/90 font-serif text-sm truncate w-full font-medium drop-shadow-md">{book}</span>
                                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            </div>
                        );
                    })}
                </div>
                
                {/* Shelf base */}
                <div className="h-4 bg-amber-900 dark:bg-slate-700 w-[110%] -ml-[5%] mt-1 rounded shadow-md"></div>
            </div>
        </div>

        {/* Question & Voting */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 animate-slideUp">
            <h3 className="text-xl font-bold text-center mb-6 text-gray-800 dark:text-white">{gameData.question}</h3>
            
            {!showResult ? (
                <div className="grid grid-cols-2 gap-4">
                    <button 
                        onClick={() => handleVote('A')}
                        className="py-4 px-2 bg-gray-50 dark:bg-slate-700 border-2 border-gray-200 dark:border-slate-600 rounded-xl font-bold text-gray-700 dark:text-white hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all transform active:scale-95"
                    >
                        {gameData.optionA}
                    </button>
                    <button 
                        onClick={() => handleVote('B')}
                        className="py-4 px-2 bg-gray-50 dark:bg-slate-700 border-2 border-gray-200 dark:border-slate-600 rounded-xl font-bold text-gray-700 dark:text-white hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all transform active:scale-95"
                    >
                        {gameData.optionB}
                    </button>
                </div>
            ) : (
                <div className="text-center animate-fadeIn">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold mb-4 ${
                        selectedOption === gameData.correctOption 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}>
                        {selectedOption === gameData.correctOption ? <CheckCircle className="w-5 h-5" /> : <BrainCircuit className="w-5 h-5" />}
                        {selectedOption === gameData.correctOption ? t.agreed : t.disagreed}
                    </div>
                    
                    <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-xl border border-gray-100 dark:border-slate-700 mb-6 text-left">
                        <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">{t.vibeCheck}</p>
                        <p className="font-medium text-gray-800 dark:text-white mb-2">
                            The consensus is: <span className="text-indigo-600 dark:text-indigo-400">{gameData.correctOption === 'A' ? gameData.optionA : gameData.optionB}</span>
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                            "{gameData.reasoning}"
                        </p>
                    </div>

                    <button 
                        onClick={loadGame}
                        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md"
                    >
                        {t.playAgain}
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};

export default ShelfiePsychoanalysis;
