
import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Eye, Clock, CheckCircle, XCircle, Trophy, ArrowRight } from 'lucide-react';

interface Props {
  onComplete: (xp: number) => void;
  language: Language;
}

interface Round {
  coverUrl: string;
  correctTitle: string;
  options: string[];
}

// Static list of famous books to ensure reliable image loading for a game
const GAME_DATA: Round[] = [
    {
        coverUrl: "https://covers.openlibrary.org/b/id/8375967-L.jpg", // 1984
        correctTitle: "1984",
        options: ["1984", "Brave New World", "Fahrenheit 451", "The Handmaid's Tale"]
    },
    {
        coverUrl: "https://covers.openlibrary.org/b/id/8259449-L.jpg", // Great Gatsby
        correctTitle: "The Great Gatsby",
        options: ["The Catcher in the Rye", "The Great Gatsby", "Of Mice and Men", "To Kill a Mockingbird"]
    },
    {
        coverUrl: "https://covers.openlibrary.org/b/id/14424560-L.jpg", // Harry Potter 1
        correctTitle: "Harry Potter and the Sorcerer's Stone",
        options: ["Percy Jackson", "Harry Potter and the Sorcerer's Stone", "The Hobbit", "Eragon"]
    },
    {
        coverUrl: "https://covers.openlibrary.org/b/id/12627934-L.jpg", // Pride and Prejudice
        correctTitle: "Pride and Prejudice",
        options: ["Jane Eyre", "Wuthering Heights", "Sense and Sensibility", "Pride and Prejudice"]
    },
    {
        coverUrl: "https://covers.openlibrary.org/b/id/10520285-L.jpg", // Dune
        correctTitle: "Dune",
        options: ["Foundation", "Neuromancer", "Dune", "Hyperion"]
    }
];

const BlurredCoverGame: React.FC<Props> = ({ onComplete, language }) => {
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [blurAmount, setBlurAmount] = useState(20);
  const [timer, setTimer] = useState(0);
  const [isRoundActive, setIsRoundActive] = useState(false);
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'ROUND_END' | 'GAME_END'>('START');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [shuffledOptions, setShuffledOptions] = useState<string[]>([]);

  const t = translations[language].blur;
  const currentRound = GAME_DATA[roundIndex];

  // Shuffle options when round starts
  useEffect(() => {
      if (currentRound) {
          const opts = [...currentRound.options];
          for (let i = opts.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [opts[i], opts[j]] = [opts[j], opts[i]];
          }
          setShuffledOptions(opts);
      }
  }, [roundIndex, currentRound]);

  // Timer logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (gameState === 'PLAYING') {
        interval = setInterval(() => {
            setBlurAmount(prev => Math.max(0, prev - 0.2)); // Decrease blur
            setTimer(prev => prev + 100);
        }, 100);
    }
    return () => clearInterval(interval);
  }, [gameState]);

  const startGame = () => {
      setRoundIndex(0);
      setScore(0);
      startRound();
  };

  const startRound = () => {
      setBlurAmount(20);
      setTimer(0);
      setSelectedOption(null);
      setGameState('PLAYING');
      setIsRoundActive(true);
  };

  const handleGuess = (option: string, index: number) => {
      if (!isRoundActive) return;
      setIsRoundActive(false);
      setSelectedOption(index);
      setGameState('ROUND_END');
      setBlurAmount(0); // Reveal

      const isCorrect = option === currentRound.correctTitle;
      if (isCorrect) {
          playSound('correct');
          // Calculate score based on blur amount remaining (earlier = higher blur = more points)
          // Max score per round 100
          const roundScore = Math.floor(Math.max(10, (blurAmount / 20) * 100));
          setScore(prev => prev + roundScore);
      } else {
          playSound('incorrect');
      }
  };

  const nextRound = () => {
      if (roundIndex + 1 < GAME_DATA.length) {
          setRoundIndex(prev => prev + 1);
          startRound();
      } else {
          setGameState('GAME_END');
          playSound('complete');
          onComplete(score); // XP = final score
      }
  };

  if (gameState === 'START') {
      return (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mb-6">
                  <Eye className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white mb-2">{t.title}</h2>
              <p className="text-gray-500 dark:text-gray-400 max-w-xs mb-8">{t.subtitle}</p>
              <button 
                onClick={startGame}
                className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                {t.start}
              </button>
          </div>
      );
  }

  if (gameState === 'GAME_END') {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center p-8">
             <Trophy className="w-20 h-20 text-yellow-400 mb-6 animate-popIn" />
             <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{t.gameOver}</h2>
             <p className="text-gray-500 dark:text-gray-400 mb-6">{t.finalScore}</p>
             <div className="text-5xl font-mono font-bold text-indigo-600 dark:text-indigo-400 mb-8">{score}</div>
             <button 
                onClick={startGame}
                className="px-8 py-3 bg-gray-800 dark:bg-slate-700 text-white rounded-full font-bold hover:bg-gray-900 dark:hover:bg-slate-600 transition-all"
             >
                Play Again
             </button>
        </div>
      );
  }

  return (
    <div className="h-full flex flex-col max-w-md mx-auto p-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
            <div className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                {t.round} {roundIndex + 1}/{GAME_DATA.length}
            </div>
            <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full">
                <Trophy className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300">{score}</span>
            </div>
        </div>

        {/* Image Area */}
        <div className="relative flex-1 max-h-[350px] bg-gray-100 dark:bg-slate-800 rounded-2xl overflow-hidden shadow-inner mb-6 border-4 border-white dark:border-slate-700">
             <img 
                src={currentRound.coverUrl} 
                alt="Guess this book" 
                className="w-full h-full object-cover transition-all duration-100"
                style={{ filter: `blur(${blurAmount}px)` }}
             />
             {gameState === 'PLAYING' && (
                 <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-mono flex items-center gap-2">
                     <Clock className="w-3 h-3" />
                     {(timer / 1000).toFixed(1)}s
                 </div>
             )}
        </div>

        {/* Options */}
        <div className="space-y-3">
            {shuffledOptions.map((option, idx) => {
                let stateClass = "bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-600";
                
                if (gameState === 'ROUND_END') {
                    if (option === currentRound.correctTitle) {
                        stateClass = "bg-green-100 dark:bg-green-900/30 border-green-500 text-green-800 dark:text-green-200";
                    } else if (idx === selectedOption) {
                        stateClass = "bg-red-100 dark:bg-red-900/30 border-red-500 text-red-800 dark:text-red-200 opacity-70";
                    } else {
                        stateClass = "bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-800 opacity-50";
                    }
                }

                return (
                    <button
                        key={idx}
                        onClick={() => handleGuess(option, idx)}
                        disabled={!isRoundActive}
                        className={`w-full p-4 rounded-xl border-2 font-bold text-sm transition-all flex items-center justify-between ${stateClass} ${isRoundActive ? 'hover:shadow-md transform active:scale-[0.99]' : ''}`}
                    >
                        <span>{option}</span>
                        {gameState === 'ROUND_END' && option === currentRound.correctTitle && <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />}
                        {gameState === 'ROUND_END' && idx === selectedOption && option !== currentRound.correctTitle && <XCircle className="w-5 h-5 text-red-500" />}
                    </button>
                );
            })}
        </div>

        {gameState === 'ROUND_END' && (
             <button 
                onClick={nextRound}
                className="mt-6 w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg animate-bounce"
             >
                {t.next} <ArrowRight className="w-4 h-4" />
             </button>
        )}
    </div>
  );
};

export default BlurredCoverGame;
