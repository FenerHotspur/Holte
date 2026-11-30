
import React, { useState, useEffect } from 'react';
import { generateCaptionImage } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Image as ImageIcon, Send, ThumbsUp, RefreshCw, Loader2 } from 'lucide-react';

interface Props {
    onComplete: (xp: number) => void;
    language: Language;
}

const CaptionThis: React.FC<Props> = ({ onComplete, language }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [caption, setCaption] = useState("");
    const [captions, setCaptions] = useState<{text: string, votes: number}[]>([
        { text: "Me trying to explain crypto to my cat", votes: 45 },
        { text: "Monday mornings be like...", votes: 32 }
    ]);

    const t = translations[language].caption;

    useEffect(() => {
        loadImage();
    }, []);

    const loadImage = async () => {
        setLoading(true);
        const url = await generateCaptionImage();
        setImageUrl(url);
        setLoading(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!caption.trim()) return;
        
        playSound('correct');
        setCaptions(prev => [{ text: caption, votes: 0 }, ...prev]);
        setCaption("");
        onComplete(50);
    };

    const handleVote = (index: number) => {
        playSound('click');
        setCaptions(prev => prev.map((c, i) => i === index ? { ...c, votes: c.votes + 1 } : c));
    };

    return (
        <div className="h-full flex flex-col max-w-2xl mx-auto p-4">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
            </div>

            <div className="flex-1 overflow-y-auto">
                 <div className="bg-black rounded-2xl overflow-hidden shadow-xl mb-6 min-h-[300px] relative flex items-center justify-center group">
                    {loading ? (
                        <div className="text-white flex flex-col items-center">
                            <Loader2 className="w-10 h-10 animate-spin mb-2" />
                            <p className="text-xs font-bold uppercase tracking-wider opacity-70">{t.loading}</p>
                        </div>
                    ) : (
                        <>
                            <img src={imageUrl!} alt="Weird vintage art" className="max-h-[400px] w-auto object-contain" />
                            <button 
                                onClick={loadImage} 
                                className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 opacity-0 group-hover:opacity-100 transition-all"
                            >
                                <RefreshCw className="w-5 h-5" />
                            </button>
                        </>
                    )}
                 </div>

                 <form onSubmit={handleSubmit} className="mb-8 relative">
                     <input 
                        type="text"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder={t.placeholder}
                        className="w-full px-6 py-4 pr-16 rounded-full border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:border-indigo-500 outline-none text-lg"
                     />
                     <button 
                        type="submit"
                        disabled={!caption.trim()}
                        className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-600 text-white rounded-full flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                     >
                        <Send className="w-5 h-5" />
                     </button>
                 </form>

                 <div>
                     <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">{t.recent}</h3>
                     <div className="space-y-3">
                         {captions.map((c, i) => (
                             <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-100 dark:border-slate-700 flex justify-between items-center">
                                 <span className="font-bold text-gray-800 dark:text-gray-200">"{c.text}"</span>
                                 <button 
                                    onClick={() => handleVote(i)}
                                    className="flex items-center gap-1 text-gray-500 hover:text-indigo-600"
                                 >
                                     <ThumbsUp className="w-4 h-4" /> {c.votes}
                                 </button>
                             </div>
                         ))}
                     </div>
                 </div>
            </div>
        </div>
    );
};

export default CaptionThis;
