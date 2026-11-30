
import React, { useState, useEffect } from 'react';
import { ConnectionsGameData, Language, ConnectionGroup } from '../types';
import { generateConnectionsGame } from '../services/geminiService';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Shuffle, RefreshCw, HelpCircle, BrainCircuit, Trophy, AlertTriangle, CheckCircle } from 'lucide-react';

interface Props {
  onComplete: (xp: number) => void;
  language: Language;
}

interface GameItem {
  id: string;
  text: string;
  groupCategory: string;
}

const LiteraryConnections: React.FC<Props> = ({ onComplete, language }) => {
  const [loading, setLoading] = useState(false);
  const [gameData, setGameData] = useState<ConnectionsGameData | null>(null);
  const [items, setItems] = useState<GameItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]); // IDs
  const [solvedGroups, setSolvedGroups] = useState<ConnectionGroup[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [guessedCombinations, setGuessedCombinations] = useState<Set<string>>(new Set());

  const t = translations[language].connections;

  useEffect(() => {
    startNewGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const startNewGame = async () => {
    setLoading(true);
    setGameData(null);
    setItems([]);
    setSelectedItems([]);
    setSolvedGroups([]);
    setMistakes(0);
    setGameOver(false);
    setFeedback(null);
    setGuessedCombinations(new Set());

    const data = await generateConnectionsGame(language);
    setGameData(data);

    // Flatten and shuffle
    const flatItems: GameItem[] = [];
    data.groups.forEach((group) => {
        group.items.forEach(text => {
            flatItems.push({
                id: `${group.category}-${text}`,
                text: text,
                groupCategory: group.category
            });
        });
    });

    // Fisher-Yates shuffle
    for (let i = flatItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [flatItems[i], flatItems[j]] = [flatItems[j], flatItems[i]];
    }

    setItems(flatItems);
    setLoading(false);
  };

  const handleShuffle = () => {
    // Only shuffle unsolved items
    const solvedIds = new Set(solvedGroups.flatMap(g => g.items.map(i => `${g.category}-${i}`)));
    const unsolvedItems = items.filter(i => !solvedIds.has(i.id));
    
    for (let i = unsolvedItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [unsolvedItems[i], unsolvedItems[j]] = [unsolvedItems[j], unsolvedItems[i]];
    }
    
    setItems(unsolvedItems);
    playSound('page-turn');
  };

  const handleSelect = (id: string) => {
    if (gameOver) return;
    
    if (selectedItems.includes(id)) {
        setSelectedItems(prev => prev.filter(itemId => itemId !== id));
        playSound('click');
    } else {
        if (selectedItems.length < 4) {
            setSelectedItems(prev => [...prev, id]);
            playSound('click');
        }
    }
  };

  const handleSubmit = () => {
    if (selectedItems.length !== 4 || gameOver) return;

    const selectedObjects = items.filter(i => selectedItems.includes(i.id));
    
    // Check for duplicates
    const combinationKey = selectedItems.slice().sort().join('|');
    if (guessedCombinations.has(combinationKey)) {
        setFeedback(t.alreadyGuessed);
        setTimeout(() => setFeedback(null), 2000);
        playSound('incorrect');
        return;
    }
    setGuessedCombinations(prev => new Set(prev).add(combinationKey));

    // Check if all belong to same category
    const firstCategory = selectedObjects[0].groupCategory;
    const allSame = selectedObjects.every(obj => obj.groupCategory === firstCategory);

    if (allSame) {
        // Success!
        const group = gameData!.groups.find(g => g.category === firstCategory)!;
        setSolvedGroups(prev => [...prev, group]);
        setItems(prev => prev.filter(i => !selectedItems.includes(i.id))); // Remove solved from grid
        setSelectedItems([]);
        playSound('correct');

        if (solvedGroups.length + 1 === 4) {
            // Win condition
            setGameOver(true);
            playSound('complete');
            onComplete(150); // 150 XP for solving
        }
    } else {
        // Failure
        setMistakes(prev => prev + 1);
        playSound('incorrect');
        
        // Check "One Away" logic
        // Count how many items belong to each category in the selection
        const counts: Record<string, number> = {};
        selectedObjects.forEach(obj => {
            counts[obj.groupCategory] = (counts[obj.groupCategory] || 0) + 1;
        });
        
        const isOneAway = Object.values(counts).some(count => count === 3);
        
        if (mistakes + 1 >= 4) {
            setGameOver(true); // Lost
        } else {
            if (isOneAway) {
                setFeedback(t.oneAway);
                setTimeout(() => setFeedback(null), 2000);
            }
        }
    }
  };

  const getDifficultyColor = (difficulty: string) => {
      switch(difficulty) {
          case 'Easy': return 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200';
          case 'Medium': return 'bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200';
          case 'Hard': return 'bg-blue-100 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200';
          case 'Tricky': return 'bg-purple-100 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200';
          default: return 'bg-gray-100';
      }
  };

  return (
    <div className="h-full flex flex-col max-w-2xl mx-auto">
        {/* Header Area */}
        <div className="text-center mb-6">
             <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
             <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{t.subtitle}</p>
        </div>

        {loading && (
             <div className="flex-1 flex items-center justify-center flex-col gap-4">
                 <RefreshCw className="w-10 h-10 animate-spin text-indigo-500" />
                 <p className="text-gray-500 font-bold animate-pulse">{t.generating}</p>
             </div>
        )}

        {!loading && gameData && (
            <div className="flex-1 flex flex-col">
                
                {/* Feedback Toast */}
                {feedback && (
                    <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50 bg-gray-900 text-white px-4 py-2 rounded-full text-sm font-bold animate-popIn shadow-lg">
                        {feedback}
                    </div>
                )}

                {/* Solved Groups */}
                <div className="space-y-2 mb-4">
                    {solvedGroups.map((group, idx) => (
                        <div key={idx} className={`p-4 rounded-xl border text-center animate-popIn ${getDifficultyColor(group.difficulty)}`}>
                            <h3 className="font-bold uppercase tracking-wide text-sm">{group.category}</h3>
                            <p className="text-xs opacity-90 mt-1 font-medium">{group.items.join(', ')}</p>
                        </div>
                    ))}
                </div>

                {/* Game Grid */}
                {items.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 sm:gap-3 mb-6">
                        {items.map((item) => {
                            const isSelected = selectedItems.includes(item.id);
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleSelect(item.id)}
                                    className={`aspect-square sm:aspect-[4/3] p-2 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center text-center transition-all duration-200 border-2 shadow-sm ${
                                        isSelected
                                        ? 'bg-indigo-600 text-white border-indigo-600 transform scale-95'
                                        : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-gray-50 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    {item.text}
                                </button>
                            );
                        })}
                    </div>
                )}
                
                {/* Game Over / Win State */}
                {gameOver && (
                     <div className="text-center p-6 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-lg mb-6 animate-slideUp">
                        {solvedGroups.length === 4 ? (
                             <>
                                <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
                                <h3 className="text-xl font-bold text-gray-800 dark:text-white">{t.victory}</h3>
                                <p className="text-gray-500 dark:text-gray-400 mb-4">{t.victoryDesc}</p>
                             </>
                        ) : (
                             <>
                                <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
                                <h3 className="text-xl font-bold text-gray-800 dark:text-white">{t.defeat}</h3>
                                <p className="text-gray-500 dark:text-gray-400 mb-4">{t.defeatDesc}</p>
                                {/* Show Reveal */}
                                <div className="space-y-2 text-left mt-4">
                                    {gameData.groups.filter(g => !solvedGroups.some(sg => sg.category === g.category)).map((g, i) => (
                                        <div key={i} className={`p-2 rounded text-center text-xs font-bold border opacity-70 ${getDifficultyColor(g.difficulty)}`}>
                                            {g.category}: {g.items.join(', ')}
                                        </div>
                                    ))}
                                </div>
                             </>
                        )}
                        <button 
                            onClick={startNewGame}
                            className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors"
                        >
                            {t.newGame}
                        </button>
                     </div>
                )}

                {/* Controls */}
                {!gameOver && (
                    <div className="mt-auto">
                        <div className="flex items-center justify-center gap-2 mb-4 text-sm font-bold text-gray-500 dark:text-gray-400">
                            <span>{t.mistakes}</span>
                            <div className="flex gap-1.5">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className={`w-3 h-3 rounded-full transition-colors ${i < mistakes ? 'bg-gray-300 dark:bg-slate-700' : 'bg-gray-800 dark:bg-gray-200'}`}></div>
                                ))}
                            </div>
                        </div>
                        <div className="flex gap-3 justify-center">
                            <button 
                                onClick={handleShuffle}
                                className="px-4 py-2.5 rounded-full border border-gray-300 dark:border-slate-600 font-bold text-gray-600 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                {t.shuffle}
                            </button>
                            <button 
                                onClick={() => setSelectedItems([])}
                                disabled={selectedItems.length === 0}
                                className="px-4 py-2.5 rounded-full border border-gray-300 dark:border-slate-600 font-bold text-gray-600 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                            >
                                {t.deselect}
                            </button>
                            <button 
                                onClick={handleSubmit}
                                disabled={selectedItems.length !== 4}
                                className="px-6 py-2.5 rounded-full bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition-colors shadow-md disabled:opacity-50 disabled:shadow-none"
                            >
                                {t.submit}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        )}
    </div>
  );
};

export default LiteraryConnections;
