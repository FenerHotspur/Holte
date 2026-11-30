
import React, { useState, useEffect } from 'react';
import { MatchmakerScenario, Language } from '../types';
import { generateMatchmakerFeed } from '../services/geminiService';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Heart, Plus, User, Book, MessageSquare, ThumbsUp, Loader2 } from 'lucide-react';

interface Props {
  onComplete: (xp: number) => void;
  language: Language;
}

const LiteraryMatchmaker: React.FC<Props> = ({ onComplete, language }) => {
  const [scenarios, setScenarios] = useState<MatchmakerScenario[]>([]);
  const [view, setView] = useState<'vote' | 'create'>('vote');
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [form, setForm] = useState({ charA: '', bookA: '', charB: '', bookB: '', scenario: '' });
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  const t = translations[language].matchmaker;

  useEffect(() => {
    loadScenarios();
  }, []);

  const loadScenarios = async () => {
    setLoading(true);
    const data = await generateMatchmakerFeed(language);
    setScenarios(data);
    setLoading(false);
  };

  const handleVote = (id: string) => {
    if (votedIds.has(id)) return;
    
    playSound('click');
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, votes: s.votes + 1 } : s));
    setVotedIds(prev => new Set(prev).add(id));
    
    // XP Reward occasionally
    if (votedIds.size % 3 === 0) {
        onComplete(10); 
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.charA || !form.scenario) return;

    const newScenario: MatchmakerScenario = {
        id: Date.now().toString(),
        ...form,
        votes: 0
    };

    setScenarios(prev => [newScenario, ...prev]);
    setView('vote');
    setForm({ charA: '', bookA: '', charB: '', bookB: '', scenario: '' });
    playSound('complete');
    onComplete(50); // XP for creating
  };

  return (
    <div className="h-full flex flex-col max-w-2xl mx-auto">
         {/* Header & Tabs */}
         <div className="mb-6 text-center">
            <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{t.subtitle}</p>
            
            <div className="flex p-1 bg-gray-100 dark:bg-slate-800 rounded-xl inline-flex mx-auto">
                <button 
                    onClick={() => setView('vote')}
                    className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'vote' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`}
                >
                    {t.tabVote}
                </button>
                <button 
                    onClick={() => setView('create')}
                    className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'create' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`}
                >
                    {t.tabCreate}
                </button>
            </div>
         </div>

         {/* Content */}
         <div className="flex-1 overflow-y-auto pb-20">
            {view === 'vote' ? (
                loading ? (
                    <div className="flex flex-col items-center justify-center h-40">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                        <p className="text-xs text-gray-400 mt-2 font-bold">{t.loading}</p>
                    </div>
                ) : (
                    <div className="space-y-4 px-2">
                        {scenarios.map(s => (
                            <div key={s.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2 flex-1">
                                        <div className="bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-lg text-sm font-bold text-indigo-700 dark:text-indigo-300">
                                            {s.charA}
                                        </div>
                                        <Heart className="w-4 h-4 text-rose-400 fill-rose-400 animate-pulse" />
                                        <div className="bg-pink-50 dark:bg-pink-900/20 px-3 py-1 rounded-lg text-sm font-bold text-pink-700 dark:text-pink-300">
                                            {s.charB}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3 mb-4">
                                    <MessageSquare className="w-5 h-5 text-gray-300 mt-1" />
                                    <p className="text-gray-700 dark:text-gray-300 italic font-serif leading-relaxed">"{s.scenario}"</p>
                                </div>
                                
                                <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 dark:border-slate-700 pt-3">
                                    <div className="flex gap-2">
                                        <span>{s.bookA}</span>
                                        <span>&</span>
                                        <span>{s.bookB}</span>
                                    </div>
                                    <button 
                                        onClick={() => handleVote(s.id)}
                                        disabled={votedIds.has(s.id)}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors ${
                                            votedIds.has(s.id) 
                                            ? 'bg-green-50 text-green-600' 
                                            : 'bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 text-gray-500'
                                        }`}
                                    >
                                        <ThumbsUp className="w-3.5 h-3.5" />
                                        <span className="font-bold">{s.votes}</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : (
                <div className="px-2">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
                        <h3 className="font-bold text-lg mb-6">{t.createTitle}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase">{t.charA}</label>
                                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-900 rounded-xl px-3 py-2 border border-gray-200 dark:border-slate-700">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <input 
                                            className="bg-transparent w-full outline-none text-sm"
                                            value={form.charA}
                                            onChange={e => setForm({...form, charA: e.target.value})}
                                            placeholder="Name"
                                            required
                                        />
                                    </div>
                                    <input 
                                        className="w-full bg-transparent text-xs border-b border-gray-200 dark:border-slate-700 py-1 outline-none"
                                        value={form.bookA}
                                        onChange={e => setForm({...form, bookA: e.target.value})}
                                        placeholder={t.bookA}
                                        required
                                    />
                                </div>
                                
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase">{t.charB}</label>
                                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-900 rounded-xl px-3 py-2 border border-gray-200 dark:border-slate-700">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <input 
                                            className="bg-transparent w-full outline-none text-sm"
                                            value={form.charB}
                                            onChange={e => setForm({...form, charB: e.target.value})}
                                            placeholder="Name"
                                            required
                                        />
                                    </div>
                                    <input 
                                        className="w-full bg-transparent text-xs border-b border-gray-200 dark:border-slate-700 py-1 outline-none"
                                        value={form.bookB}
                                        onChange={e => setForm({...form, bookB: e.target.value})}
                                        placeholder={t.bookB}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 pt-2">
                                <label className="text-xs font-bold text-gray-400 uppercase">{t.scenario}</label>
                                <textarea 
                                    className="w-full bg-gray-50 dark:bg-slate-900 rounded-xl p-3 border border-gray-200 dark:border-slate-700 outline-none text-sm min-h-[80px]"
                                    value={form.scenario}
                                    onChange={e => setForm({...form, scenario: e.target.value})}
                                    placeholder={t.scenarioPlaceholder}
                                    required
                                />
                            </div>

                            <button 
                                type="submit"
                                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md mt-2"
                            >
                                {t.submit}
                            </button>
                        </form>
                    </div>
                </div>
            )}
         </div>
    </div>
  );
};

export default LiteraryMatchmaker;
