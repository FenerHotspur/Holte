
import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { RefreshCw, Trophy, Grid3X3 } from 'lucide-react';

interface Props {
  bookTitle: string;
  onComplete: (xp: number) => void;
  language: Language;
}

interface Piece {
  currentPos: number;
  correctPos: number;
}

const CoverJigsaw: React.FC<Props> = ({ bookTitle, onComplete, language }) => {
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  
  const t = translations[language].jigsaw;
  const gridSize = 3; // 3x3 grid
  const pieceCount = gridSize * gridSize;

  useEffect(() => {
    initializeGame();
  }, [bookTitle]);

  const initializeGame = async () => {
    setLoading(true);
    setIsComplete(false);
    setMoves(0);
    setSelectedPiece(null);

    // Fetch cover
    try {
        const query = bookTitle || 'Classic Literature';
        const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(query)}&maxResults=1`);
        const data = await res.json();
        let link = data.items?.[0]?.volumeInfo?.imageLinks?.thumbnail;
        
        if (!link) {
            link = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80"; // Fallback book image
        } else {
            link = link.replace('http:', 'https:');
            // Try to get higher res by modifying zoom parameter if present
            link = link.replace('&zoom=1', '&zoom=2'); 
        }
        setCoverUrl(link);
    } catch (e) {
        setCoverUrl("https://images.unsplash.com/photo-1543002588-bfa74002ed7e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80");
    }

    // Generate pieces
    const newPieces: Piece[] = Array.from({ length: pieceCount }, (_, i) => ({
      correctPos: i,
      currentPos: i
    }));

    // Shuffle
    // Ensure solvable? Swapping any two pieces keeps it solvable in this mechanic
    for (let i = newPieces.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newPieces[i].currentPos, newPieces[j].currentPos] = [newPieces[j].currentPos, newPieces[i].currentPos];
    }
    
    setPieces(newPieces);
    setLoading(false);
  };

  const handlePieceClick = (index: number) => {
    if (isComplete) return;

    if (selectedPiece === null) {
      setSelectedPiece(index);
      playSound('click');
    } else {
      if (selectedPiece === index) {
        setSelectedPiece(null); // Deselect
        return;
      }

      // Swap
      const newPieces = [...pieces];
      const tempPos = newPieces[index].currentPos;
      newPieces[index].currentPos = newPieces[selectedPiece].currentPos;
      newPieces[selectedPiece].currentPos = tempPos;
      
      setPieces(newPieces);
      setMoves(prev => prev + 1);
      setSelectedPiece(null);
      playSound('page-turn');

      // Check win
      const isSolved = newPieces.every((p, i) => p.currentPos === p.correctPos);
      if (isSolved) {
        setIsComplete(true);
        playSound('complete');
        onComplete(100);
      }
    }
  };

  return (
    <div className="flex flex-col items-center h-full max-w-lg mx-auto">
       <div className="text-center mb-6">
             <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
             <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{t.subtitle}</p>
       </div>

       {loading ? (
          <div className="flex-1 flex items-center justify-center">
              <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
          </div>
       ) : (
          <>
            {/* Game Board */}
            <div className="relative w-full max-w-[300px] aspect-[2/3] bg-gray-200 dark:bg-slate-800 rounded-lg overflow-hidden shadow-xl border-4 border-white dark:border-slate-700">
               {pieces.map((piece, index) => {
                 // Calculate position for rendering the "piece" of the image
                 // The image is fixed, we just show a different part of it in each grid cell
                 
                 // Grid coordinates of the SLOT
                 const row = Math.floor(index / gridSize);
                 const col = index % gridSize;
                 
                 // Grid coordinates of the TEXTURE (the part of image to show)
                 const texRow = Math.floor(piece.currentPos / gridSize);
                 const texCol = piece.currentPos % gridSize;
                 
                 const isSelected = selectedPiece === index;
                 const isCorrect = piece.currentPos === piece.correctPos;

                 return (
                   <div
                      key={index}
                      onClick={() => handlePieceClick(index)}
                      className={`absolute cursor-pointer transition-all duration-300 border-white/20 box-border ${
                          isSelected ? 'z-10 ring-2 ring-indigo-500 scale-105 shadow-lg' : 'z-0 hover:brightness-110'
                      } ${isComplete ? 'border-none' : 'border'}`}
                      style={{
                        width: `${100 / gridSize}%`,
                        height: `${100 / gridSize}%`,
                        left: `${col * (100 / gridSize)}%`,
                        top: `${row * (100 / gridSize)}%`,
                        backgroundImage: `url(${coverUrl})`,
                        backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                        backgroundPosition: `${texCol * (100 / (gridSize - 1))}% ${texRow * (100 / (gridSize - 1))}%`
                      }}
                   />
                 );
               })}
               
               {isComplete && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn z-20">
                      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl text-center shadow-2xl transform scale-110">
                          <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-2" />
                          <h3 className="text-xl font-bold text-gray-800 dark:text-white">{t.completed}</h3>
                          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{moves} {t.moves}</p>
                          <button 
                             onClick={initializeGame}
                             className="px-4 py-2 bg-indigo-600 text-white rounded-full font-bold text-sm hover:bg-indigo-700 transition-colors"
                          >
                             {t.playAgain}
                          </button>
                      </div>
                  </div>
               )}
            </div>

            {/* Stats */}
            <div className="mt-8 flex gap-8 text-center">
               <div>
                  <div className="text-xs font-bold uppercase text-gray-400 tracking-wider">{t.moves}</div>
                  <div className="text-2xl font-mono font-bold text-gray-800 dark:text-white">{moves}</div>
               </div>
               <div>
                   <div className="text-xs font-bold uppercase text-gray-400 tracking-wider">XP Reward</div>
                   <div className="text-2xl font-mono font-bold text-indigo-600 dark:text-indigo-400">100</div>
               </div>
            </div>
          </>
       )}
    </div>
  );
};

export default CoverJigsaw;
