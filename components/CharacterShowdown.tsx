
import React, { useState, useEffect } from 'react';
import { ShowdownPair, Language } from '../types';
import { generateShowdownPairs } from '../services/geminiService';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Swords, Check, Trophy, Loader2 } from 'lucide-react';

interface Props {
  onComplete: (xp: number) => void;
  language: Language;
}

const CharacterShowdown: React.FC<Props> = ({ onComplete, language }) => {
  const [loading, setLoading] = useState(true);
  const [pairs, setPairs] = useState<ShowdownPair[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasVoted, setHasVoted] = useState(false);
  const [percentages, setPercentages] = useState({ left: 50, right: 50 });
  const [completed, setCompleted] = useState(false);

  const t = translations[language].showdown;

  useEffect(() => {
    loadPairs();
  }, []);

  const loadPairs = async () => {
    setLoading(true);
    const data = await generateShowdownPairs(language);
    setPairs(data);
    setLoading(false);
  };

  const handleVote = (side: 'left' | 'right') => {
    if (hasVoted) return;
    
    playSound('click');
    
    // Simulate percentages (random but close)
    const leftPct = Math.floor(Math.random() * 30) + 35; // 35-65
    const rightPct = 100 - leftPct;
    
    setPercentages({ left: leftPct, right: rightPct });
    setHasVoted(true);

    setTimeout(() => {
        if (currentIndex + 1 < pairs.length) {
            setCurrentIndex(prev => prev + 1);
            setHasVoted(false);
            setPercentages({ left: 50, right: 50 });
        } else {
            setCompleted(true);
            playSound('complete');
            onComplete(150);
        }
    }, 1500);
  };

  if (loading) {
      return (
          <div className="h-full flex flex-col items-center justify-center">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <p className="text-gray-500 font-medium">{t.generating}</p>
          </div>
      );
  }

  if (completed) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <Trophy className="w-20 h-20 text-yellow-500 mb-6 animate-popIn" />
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{t.completed}</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">{t.thanks}</p>
              <button 
                 onClick={() => { setCompleted(false); setCurrentIndex(0); setHasVoted(false); loadPairs(); }}
                 className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors"
              >
                 Play Again
              </button>
          </div>
      );
  }

  const currentPair = pairs[currentIndex];

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto p-4">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t.subtitle}</p>
        </div>

        <div className="flex-1 flex flex-col relative">
            {/* Question Badge */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                 <div className="bg-gray-900 text-white px-6 py-2 rounded-full text-sm font-bold shadow-xl border border-gray-700">
                    {currentPair.question}
                 </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 md:gap-0 h-full">
                {/* Left Character */}
                <button 
                    onClick={() => handleVote('left')}
                    className="flex-1 bg-indigo-50 dark:bg-slate-800 rounded-3xl md:rounded-r-none md:rounded-l-3xl p-8 flex flex-col items-center justify-center relative hover:bg-indigo-100 dark:hover:bg-slate-700 transition-colors group border-4 border-transparent hover:border-indigo-300"
                >
                    <div className="mb-4">
                        <span className="text-6xl font-black text-indigo-200 dark:text-slate-600">{currentPair.charA.charAt(0)}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{currentPair.charA}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{currentPair.bookA}</p>
                    
                    {hasVoted && (
                        <div className="mt-4 animate-slideUp">
                            <span className="text-4xl font-bold text-indigo-600">{percentages.left}%</span>
                            <span className="text-xs text-gray-400 block">{t.votes}</span>
                        </div>
                    )}
                </button>

                {/* VS Badge */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
                    <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-900 border-4 border-gray-200 dark:border-slate-700 flex items-center justify-center shadow-lg">
                        <span className="font-black text-gray-400 italic">{t.vs}</span>
                    </div>
                </div>

                {/* Right Character */}
                <button 
                    onClick={() => handleVote('right')}
                    className="flex-1 bg-rose-50 dark:bg-slate-800 rounded-3xl md:rounded-l-none md:rounded-r-3xl p-8 flex flex-col items-center justify-center relative hover:bg-rose-100 dark:hover:bg-slate-700 transition-colors group border-4 border-transparent hover:border-rose-300"
                >
                    <div className="mb-4">
                        <span className="text-6xl font-black text-rose-200 dark:text-slate-600">{currentPair.charB.charAt(0)}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{currentPair.charB}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{currentPair.bookB}</p>
                    
                    {hasVoted && (
                        <div className="mt-4 animate-slideUp">
                            <span className="text-4xl font-bold text-rose-600">{percentages.right}%</span>
                            <span className="text-xs text-gray-400 block">{t.votes}</span>
                        </div>
                    )}
                </button>
            </div>
        </div>
    </div>
  );
};

export default CharacterShowdown;
