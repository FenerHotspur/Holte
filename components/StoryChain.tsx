
import React, { useState, useEffect, useRef } from 'react';
import { generateStoryStarter } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Edit3, Send, Clock, RefreshCw } from 'lucide-react';

interface Props {
    onComplete: (xp: number) => void;
    language: Language;
}

interface ChainNode {
    text: string;
    author: string; // "AI" or "You" or "Anon"
    timestamp: string;
}

const StoryChain: React.FC<Props> = ({ onComplete, language }) => {
    const [chain, setChain] = useState<ChainNode[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(true);
    const endRef = useRef<HTMLDivElement>(null);

    const t = translations[language].storyChain;

    useEffect(() => {
        startChain();
    }, []);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chain]);

    const startChain = async () => {
        setLoading(true);
        const starter = await generateStoryStarter(language);
        setChain([{
            text: starter,
            author: "The Storyteller",
            timestamp: "Just now"
        }]);
        setLoading(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        playSound('click');
        const newNode: ChainNode = {
            text: input.trim(),
            author: "You",
            timestamp: "Just now"
        };
        
        setChain(prev => [...prev, newNode]);
        setInput("");
        onComplete(20); // Small XP for contributing

        // Simulate other user adding a line
        setTimeout(() => {
            setChain(prev => [...prev, {
                text: language === 'tr' ? "Aniden, gökyüzü karardı." : "Suddenly, the sky turned dark.",
                author: "Mystery Writer",
                timestamp: "Just now"
            }]);
            playSound('page-turn');
        }, 3000);
    };

    return (
        <div className="h-full flex flex-col max-w-3xl mx-auto">
             <div className="text-center mb-6">
                <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
            </div>

            <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col">
                <div className="bg-gray-50 dark:bg-slate-900 p-3 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
                    <span className="text-xs font-bold uppercase text-gray-500 tracking-wider">{t.theStorySoFar}</span>
                    <button onClick={startChain} className="text-gray-400 hover:text-indigo-600"><RefreshCw className="w-4 h-4" /></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4 font-serif text-lg leading-relaxed text-gray-800 dark:text-gray-200">
                    {loading ? (
                        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>
                    ) : (
                        <>
                            {chain.map((node, i) => (
                                <span key={i} className={`${node.author === "You" ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-900 dark:text-indigo-100" : ""} px-1 rounded decoration-clone box-decoration-clone`}>
                                    {node.text}{" "}
                                </span>
                            ))}
                            <span className="inline-block w-2 h-5 bg-indigo-500 animate-pulse ml-1 align-middle"></span>
                        </>
                    )}
                    <div ref={endRef} />
                </div>

                <div className="p-4 bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700">
                    <form onSubmit={handleSubmit} className="flex gap-2">
                        <input 
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={t.placeholder}
                            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-800"
                        />
                        <button 
                            type="submit"
                            disabled={!input.trim()}
                            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                    <p className="text-xs text-gray-400 mt-2 text-center flex items-center justify-center gap-1">
                        <Clock className="w-3 h-3" /> {t.reset}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StoryChain;
