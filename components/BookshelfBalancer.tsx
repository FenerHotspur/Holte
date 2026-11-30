
import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { RotateCcw, Trophy } from 'lucide-react';

interface Props {
  onComplete: (xp: number) => void;
  language: Language;
}

interface Book {
    id: number;
    weight: number;
    width: number; // percentage
    color: string;
    height: number; // percentage
    x: number; // position on shelf -50 to 50
    y: number; // vertical stack position
}

const SHELF_WIDTH = 100;
const MAX_TORQUE = 2000; // Threshold for tipping

const BookshelfBalancer: React.FC<Props> = ({ onComplete, language }) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [nextBook, setNextBook] = useState<Omit<Book, 'x' | 'y' | 'id'>>({ width: 10, height: 30, weight: 10, color: '#4f46e5' });
  const [hoverX, setHoverX] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [shelfAngle, setShelfAngle] = useState(0);
  const [score, setScore] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const t = translations[language].balancer;

  useEffect(() => {
      generateNextBook();
  }, []);

  const generateNextBook = () => {
      const width = 5 + Math.random() * 10; // 5-15%
      const height = 20 + Math.random() * 30; // 20-50%
      const weight = width * height * 0.1; // Density approx
      const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      setNextBook({ width, height, weight, color });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      if (gameOver || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      // Convert to -50 to 50 scale relative to center
      const percent = (x / rect.width) * 100 - 50;
      setHoverX(Math.max(-50 + nextBook.width/2, Math.min(50 - nextBook.width/2, percent)));
  };

  const handleClick = () => {
      if (gameOver) return;
      
      const newBook: Book = {
          id: Date.now(),
          ...nextBook,
          x: hoverX,
          y: 0 // logic for stacking would go here, simplified to just placement on bar for "Balancing" mechanic
      };

      const newBooks = [...books, newBook];
      setBooks(newBooks);
      setScore(prev => prev + 1);
      playSound('click');

      // Calculate Torque
      let netTorque = 0;
      newBooks.forEach(b => {
          netTorque += b.weight * b.x;
      });

      const newAngle = Math.min(20, Math.max(-20, netTorque / 100));
      setShelfAngle(newAngle);

      if (Math.abs(netTorque) > MAX_TORQUE) {
          setGameOver(true);
          setShelfAngle(netTorque > 0 ? 45 : -45);
          playSound('incorrect');
      } else {
          generateNextBook();
      }
  };

  const restart = () => {
      setBooks([]);
      setScore(0);
      setShelfAngle(0);
      setGameOver(false);
      generateNextBook();
  };

  return (
    <div className="h-full flex flex-col">
        <div className="flex justify-between items-end px-6 pb-4 border-b border-gray-100 dark:border-slate-800">
             <div>
                <h2 className="text-xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t.subtitle}</p>
             </div>
             <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-lg">
                 <Trophy className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                 <span className="font-bold text-indigo-700 dark:text-indigo-300">{score} {t.score}</span>
             </div>
        </div>

        <div className="flex-1 relative bg-slate-50 dark:bg-slate-950 overflow-hidden flex flex-col items-center justify-center">
            
            {gameOver && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl text-center animate-popIn">
                        <h3 className="text-xl font-bold text-rose-500 mb-2">{t.gameOver}</h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">Final Score: {score}</p>
                        <button 
                            onClick={restart}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 mx-auto"
                        >
                            <RotateCcw className="w-4 h-4" /> {t.restart}
                        </button>
                    </div>
                </div>
            )}

            {/* Game Area */}
            <div 
                ref={containerRef}
                className="relative w-full max-w-md h-[400px] cursor-crosshair"
                onMouseMove={handleMouseMove}
                onClick={handleClick}
            >
                {/* Next Book Hover Ghost */}
                {!gameOver && (
                    <div 
                        className="absolute opacity-50 border-2 border-dashed border-gray-400 pointer-events-none transition-transform duration-75"
                        style={{
                            left: '50%',
                            top: '20px', // Floating above
                            width: `${nextBook.width}%`,
                            height: `${nextBook.height}px`,
                            backgroundColor: nextBook.color,
                            transform: `translateX(${hoverX}%) translateX(-50%)` // Center anchor
                        }}
                    ></div>
                )}

                {/* Seesaw Assembly */}
                <div 
                    className="absolute top-[200px] left-0 w-full h-2 transition-transform duration-500 ease-out"
                    style={{ transform: `rotate(${shelfAngle}deg)`, transformOrigin: 'center center' }}
                >
                    {/* Shelf Bar */}
                    <div className="h-4 bg-amber-800 rounded-sm relative w-full">
                        {/* Placed Books */}
                        {books.map(book => (
                            <div
                                key={book.id}
                                className="absolute bottom-full border-l border-white/20"
                                style={{
                                    left: '50%',
                                    width: `${book.width}%`,
                                    height: `${book.height}px`,
                                    backgroundColor: book.color,
                                    transform: `translateX(${book.x}%) translateX(-50%)`,
                                    boxShadow: '2px 2px 5px rgba(0,0,0,0.2)'
                                }}
                            >
                                <div className="w-full h-full bg-gradient-to-r from-black/10 to-transparent"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Fulcrum */}
                <div className="absolute top-[200px] left-1/2 -translate-x-1/2 pt-4">
                    <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-b-[40px] border-b-gray-400 dark:border-b-slate-600"></div>
                </div>

                {/* Floor */}
                <div className="absolute bottom-0 w-full h-20 bg-gray-200 dark:bg-slate-800 border-t-4 border-gray-300 dark:border-slate-700"></div>
            </div>
            
            <div className="mt-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                {t.weight}: {nextBook.weight.toFixed(1)}
            </div>
        </div>
    </div>
  );
};

export default BookshelfBalancer;
