
import React from 'react';
import { LeaderboardUser, Language } from '../types';
import { translations } from '../translations';
import { Trophy, Medal, Crown, Flame } from 'lucide-react';

interface Props {
    currentUser: { id: string, name: string, xp: number, avatar?: string };
    language: Language;
}

const MOCK_LEADERBOARD: LeaderboardUser[] = [
    { id: 'top1', name: 'Bibliophile_Queen', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Queen', level: 42, xp: 12500, streak: 145 },
    { id: 'top2', name: 'SciFi_Steve', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Steve', level: 38, xp: 11200, streak: 12 },
    { id: 'top3', name: 'Novel_Nancy', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Nancy', level: 35, xp: 10800, streak: 45 },
    { id: 'u4', name: 'Page_Turner', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Page', level: 28, xp: 8400, streak: 5 },
    { id: 'u5', name: 'Ink_Heart', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Ink', level: 22, xp: 6600, streak: 20 },
];

const Leaderboard: React.FC<Props> = ({ currentUser, language }) => {
    const t = translations[language].profile.gamification;

    // Inject current user if not in top 5 for display purposes, or just sort mock data
    let displayUsers = [...MOCK_LEADERBOARD];
    
    // Simple sort
    displayUsers.sort((a, b) => b.xp - a.xp);

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-slate-700 bg-gradient-to-r from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-amber-500" />
                    <h3 className="font-serif font-bold text-gray-800 dark:text-white">{t.leaderboard}</h3>
                </div>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{t.globalRank}</span>
            </div>

            <div className="divide-y divide-gray-50 dark:divide-slate-700">
                {displayUsers.map((user, index) => (
                    <div 
                        key={user.id} 
                        className={`flex items-center p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors ${user.id === currentUser.id ? 'bg-indigo-50/50 dark:bg-indigo-900/10' : ''}`}
                    >
                        <div className="w-8 font-bold text-gray-400 dark:text-gray-500 text-center mr-2 font-mono">
                            {index + 1}
                        </div>
                        
                        <div className="relative mr-4">
                            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full bg-gray-200 dark:bg-slate-600 object-cover border-2 border-white dark:border-slate-700 shadow-sm" />
                            {index === 0 && <div className="absolute -top-2 -right-2 bg-amber-400 text-white p-0.5 rounded-full shadow-sm"><Crown className="w-3 h-3" /></div>}
                            {index === 1 && <div className="absolute -top-2 -right-2 bg-slate-400 text-white p-0.5 rounded-full shadow-sm"><Medal className="w-3 h-3" /></div>}
                            {index === 2 && <div className="absolute -top-2 -right-2 bg-orange-400 text-white p-0.5 rounded-full shadow-sm"><Medal className="w-3 h-3" /></div>}
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <p className={`text-sm font-bold truncate ${user.id === currentUser.id ? 'text-indigo-700 dark:text-indigo-400' : 'text-gray-800 dark:text-gray-200'}`}>
                                    {user.name}
                                    {user.id === currentUser.id && " (You)"}
                                </p>
                                {user.streak > 3 && (
                                    <div className="flex items-center gap-0.5 text-[10px] font-bold text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-1.5 py-0.5 rounded-full">
                                        <Flame className="w-2.5 h-2.5 fill-orange-500" />
                                        {user.streak}
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Lvl {user.level}</p>
                        </div>

                        <div className="text-right">
                            <p className="font-mono font-bold text-gray-700 dark:text-gray-300 text-sm">{user.xp.toLocaleString()}</p>
                            <p className="text-[10px] uppercase text-gray-400 font-bold">XP</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Leaderboard;
