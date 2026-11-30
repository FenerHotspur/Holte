
import React, { useState, useEffect } from 'react';
import { generateSixWordPrompt } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { PenTool, Send, ThumbsUp, Quote, RefreshCw, Share2, Check } from 'lucide-react';

interface Props {
    onComplete: (xp: number) => void;
    language: Language;
}

const SixWordStory: React.FC<Props> = ({ onComplete, language }) => {
    const [prompt, setPrompt] = useState("");
    const [story, setStory] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [communityStories, setCommunityStories] = useState([
        { text: "For sale: baby shoes, never worn.", votes: 124 },
        { text: "Wrong number, said a familiar voice.", votes: 89 },
        { text: "Sorry soldier, shoes sold in pairs.", votes: 45 }
    ]);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const t = translations[language].sixWord;

    useEffect(() => {
        loadPrompt();
    }, []);

    const loadPrompt = async () => {
        setLoading(true);
        const p = await generateSixWordPrompt(language);
        setPrompt(p);
        setLoading(false);
    };

    const wordCount = story.trim().split(/\s+/).filter(w => w.length > 0).length;
    const isValid = wordCount === 6;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid) return;

        playSound('complete');
        setSubmitted(true);
        setCommunityStories(prev => [{ text: story, votes: 0 }, ...prev]);
        onComplete(50); // XP Reward
    };

    const handleVote = (index: number) => {
        playSound('click');
        setCommunityStories(prev => prev.map((s, i) => i === index ? { ...s, votes: s.votes + 1 } : s));
    };

    const handleShare = async (text: string, id: string) => {
        const shareText = `"${text}" — A Six Word Story on BiblioQuest`;
        const shareData = {
            title: 'Six Word Story',
            text: shareText,
        };

        if (navigator.share && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
            } catch (e) {
                // User cancelled share
            }
        } else {
            try {
                await navigator.clipboard.writeText(shareText);
                setCopiedId(id);
                setTimeout(() => setCopiedId(null), 2000);
            } catch (e) {
                console.error('Failed to copy');
            }
        }
    };

    return (
        <div className="h-full flex flex-col max-w-2xl mx-auto p-4">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/20 p-6 rounded-2xl border border-amber-100 dark:border-amber-900/50 mb-8 text-center relative overflow-hidden">
                <Quote className="absolute top-2 left-2 w-8 h-8 text-amber-200 dark:text-amber-800/50" />
                <h3 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-2">{t.prompt}</h3>
                {loading ? (
                    <div className="h-8 w-48 bg-amber-200/50 rounded animate-pulse mx-auto"></div>
                ) : (
                    <p className="text-xl font-serif font-medium text-gray-800 dark:text-gray-100">"{prompt}"</p>
                )}
                 <button 
                    onClick={loadPrompt} 
                    disabled={loading}
                    className="absolute top-2 right-2 p-2 text-amber-400 hover:text-amber-600 transition-colors"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            {!submitted ? (
                <form onSubmit={handleSubmit} className="mb-12">
                    <div className="relative">
                        <input
                            type="text"
                            value={story}
                            onChange={(e) => setStory(e.target.value)}
                            placeholder={t.placeholder}
                            className={`w-full p-6 text-center text-lg font-serif bg-white dark:bg-slate-800 border-2 rounded-2xl outline-none transition-all ${
                                isValid 
                                ? 'border-green-400 focus:border-green-500 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/30' 
                                : 'border-gray-200 dark:border-slate-700 focus:border-indigo-400'
                            }`}
                        />
                        <div className={`absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold px-2 py-1 rounded-lg ${
                            isValid ? 'bg-green-100 text-green-700' : 
                            wordCount > 6 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'
                        }`}>
                            {wordCount}/6
                        </div>
                    </div>
                    <div className="mt-2 text-center text-xs font-medium">
                        {wordCount > 6 && <span className="text-red-500">{t.tooLong}</span>}
                        {wordCount < 6 && wordCount > 0 && <span className="text-gray-400">{t.tooShort}</span>}
                        {isValid && <span className="text-green-600">{t.perfect}</span>}
                    </div>
                    
                    <button
                        type="submit"
                        disabled={!isValid}
                        className="w-full mt-4 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-md"
                    >
                        {t.submit}
                    </button>
                </form>
            ) : (
                <div className="text-center mb-12 animate-popIn">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full text-green-600 mb-4">
                        <PenTool className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Published!</h3>
                    <div className="text-2xl font-serif italic text-indigo-600 dark:text-indigo-400 mb-6">"{story}"</div>
                    
                    <div className="flex justify-center gap-3">
                        <button 
                            onClick={() => { setSubmitted(false); setStory(""); loadPrompt(); }}
                            className="px-6 py-2 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-full font-bold hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            Write Another
                        </button>
                        <button 
                            onClick={() => handleShare(story, 'main-story')}
                            className="px-6 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full font-bold hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors flex items-center gap-2"
                        >
                            {copiedId === 'main-story' ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                            {copiedId === 'main-story' ? "Copied" : "Share"}
                        </button>
                    </div>
                </div>
            )}

            <div className="flex-1 overflow-y-auto">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">{t.community}</h3>
                <div className="space-y-3">
                    {communityStories.map((s, i) => (
                        <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-100 dark:border-slate-700 flex items-center justify-between shadow-sm">
                            <p className="font-serif text-gray-700 dark:text-gray-300 italic pr-4">"{s.text}"</p>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => handleShare(s.text, `story-${i}`)}
                                    className="p-2 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-indigo-500 transition-colors"
                                    title="Share"
                                >
                                    {copiedId === `story-${i}` ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
                                </button>
                                <button 
                                    onClick={() => handleVote(i)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 dark:bg-slate-900 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                >
                                    <ThumbsUp className="w-3.5 h-3.5" />
                                    <span className="text-xs font-bold">{s.votes}</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SixWordStory;
