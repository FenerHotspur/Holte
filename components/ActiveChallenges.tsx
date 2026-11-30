
import React from 'react';
import { Challenge, Language } from '../types';
import { translations } from '../translations';
import { Flame, Swords, Rocket, BrainCircuit, BookOpen, Star } from 'lucide-react';

interface Props {
    challenges: Challenge[];
    language: Language;
}

const getIcon = (iconName: string) => {
    switch(iconName) {
        case 'Flame': return <Flame className="w-5 h-5 text-orange-500" />;
        case 'Swords': return <Swords className="w-5 h-5 text-indigo-500" />;
        case 'Rocket': return <Rocket className="w-5 h-5 text-purple-500" />;
        case 'BrainCircuit': return <BrainCircuit className="w-5 h-5 text-pink-500" />;
        default: return <Star className="w-5 h-5 text-yellow-500" />;
    }
};

const ActiveChallenges: React.FC<Props> = ({ challenges, language }) => {
    const t = translations[language].profile.gamification;

    // Filter valid challenges to avoid crash
    const validChallenges = challenges?.filter(c => !!c) || [];

    return (
        <div className="space-y-4">
            <h3 className="font-serif font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                <Swords className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                {t.challenges}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {validChallenges.map(challenge => {
                    const percent = Math.min(100, Math.round((challenge.current / challenge.target) * 100));
                    const isComplete = challenge.current >= challenge.target;

                    return (
                        <div key={challenge.id} className={`relative overflow-hidden bg-white dark:bg-slate-800 p-4 rounded-2xl border transition-all ${isComplete ? 'border-green-200 dark:border-green-900/50 bg-green-50/30 dark:bg-green-900/10' : 'border-gray-100 dark:border-slate-700'}`}>
                            <div className="flex justify-between items-start mb-2 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 shadow-sm flex items-center justify-center">
                                        {getIcon(challenge.icon)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-800 dark:text-white text-sm">{challenge.title}</h4>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{challenge.description}</div>
                                    </div>
                                </div>
                                <div className="text-xs font-bold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded-lg">
                                    +{challenge.rewardXp} XP
                                </div>
                            </div>

                            <div className="mt-3 relative z-10">
                                <div className="flex justify-between text-xs font-bold text-gray-400 dark:text-gray-500 mb-1 uppercase tracking-wider">
                                    <span>Progress</span>
                                    <span className={isComplete ? 'text-green-600 dark:text-green-400' : 'text-indigo-600 dark:text-indigo-400'}>{challenge.current} / {challenge.target}</span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full transition-all duration-1000 ${isComplete ? 'bg-green-500' : 'bg-indigo-500'}`}
                                        style={{ width: `${percent}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ActiveChallenges;
