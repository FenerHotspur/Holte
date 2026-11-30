
import React from 'react';
import { Globe, Feather, Coffee, Anchor, Sparkles } from 'lucide-react';
import { Language } from '../types';

interface Props {
  onSelect: (lang: Language) => void;
}

export const LanguageSelector: React.FC<Props> = ({ onSelect }) => {
  return (
    <div className="fixed inset-0 z-[200] bg-[#fafafa] dark:bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden animate-fadeIn">
       {/* Decorative Background Elements */}
       <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-300/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-amber-300/10 rounded-full blur-3xl animate-pulse delay-700"></div>
          <div className="absolute top-[40%] left-[20%] w-4 h-4 bg-yellow-400 rounded-full animate-ping-slow opacity-50"></div>
          <div className="absolute top-[60%] right-[30%] w-2 h-2 bg-purple-400 rounded-full animate-ping-slow delay-500 opacity-50"></div>
       </div>

       <div className="relative z-10 max-w-4xl w-full text-center space-y-8">
          <div className="space-y-4">
             <div className="inline-flex items-center justify-center p-5 bg-white dark:bg-slate-800 rounded-full shadow-2xl mb-2 border-4 border-indigo-50 dark:border-slate-700 animate-bounce">
                <Globe className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
             </div>
             <h1 className="text-4xl md:text-6xl font-serif font-bold text-gray-900 dark:text-white tracking-tight drop-shadow-sm">
                Choose Your Narrative Voice
             </h1>
             <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400 font-serif italic max-w-lg mx-auto">
                "The limits of my language mean the limits of my world." <br/>
                <span className="text-sm not-italic opacity-60">— Ludwig Wittgenstein</span>
             </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 px-4">
             {/* English */}
             <button 
                onClick={() => onSelect('en')}
                className="group relative bg-white dark:bg-slate-900 p-8 rounded-[2rem] border-2 border-gray-100 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 shadow-xl hover:shadow-2xl hover:shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-2 overflow-hidden"
             >
                <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-50 dark:bg-indigo-900/20 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                
                <div className="relative z-10 flex flex-col items-center gap-4">
                   <div className="p-4 bg-indigo-100 dark:bg-indigo-900/40 rounded-2xl text-indigo-600 dark:text-indigo-400 group-hover:rotate-12 transition-transform duration-300 shadow-sm">
                      <Feather className="w-8 h-8" />
                   </div>
                   <div>
                       <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-1">The Common Tongue</h3>
                       <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">English</p>
                   </div>
                   <p className="text-xs text-gray-400 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                       For the classic adventurer seeking clarity and wit across the realm.
                   </p>
                </div>
             </button>

             {/* Turkish */}
             <button 
                onClick={() => onSelect('tr')}
                className="group relative bg-white dark:bg-slate-900 p-8 rounded-[2rem] border-2 border-gray-100 dark:border-slate-800 hover:border-rose-500 dark:hover:border-rose-500 shadow-xl hover:shadow-2xl hover:shadow-rose-500/20 transition-all duration-300 hover:-translate-y-2 overflow-hidden"
             >
                <div className="absolute -top-12 -right-12 w-24 h-24 bg-rose-50 dark:bg-rose-900/20 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                
                <div className="relative z-10 flex flex-col items-center gap-4">
                   <div className="p-4 bg-rose-100 dark:bg-rose-900/40 rounded-2xl text-rose-600 dark:text-rose-400 group-hover:rotate-12 transition-transform duration-300 shadow-sm">
                      <Coffee className="w-8 h-8" />
                   </div>
                   <div>
                       <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-1">The Silk Road</h3>
                       <p className="text-sm font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest">Türkçe</p>
                   </div>
                   <p className="text-xs text-gray-400 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                       For those who read fortunes in coffee grounds and seek ancient wisdom.
                   </p>
                </div>
             </button>

             {/* Danish */}
             <button 
                onClick={() => onSelect('da')}
                className="group relative bg-white dark:bg-slate-900 p-8 rounded-[2rem] border-2 border-gray-100 dark:border-slate-800 hover:border-sky-500 dark:hover:border-sky-500 shadow-xl hover:shadow-2xl hover:shadow-sky-500/20 transition-all duration-300 hover:-translate-y-2 overflow-hidden"
             >
                <div className="absolute -top-12 -right-12 w-24 h-24 bg-sky-50 dark:bg-sky-900/20 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                
                <div className="relative z-10 flex flex-col items-center gap-4">
                   <div className="p-4 bg-sky-100 dark:bg-sky-900/40 rounded-2xl text-sky-600 dark:text-sky-400 group-hover:rotate-12 transition-transform duration-300 shadow-sm">
                      <Anchor className="w-8 h-8" />
                   </div>
                   <div>
                       <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-1">The Nordic Saga</h3>
                       <p className="text-sm font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest">Dansk</p>
                   </div>
                   <p className="text-xs text-gray-400 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                       For hygge seekers, viking souls, and minimalist designers.
                   </p>
                </div>
             </button>
          </div>
          
          <div className="pt-8 opacity-50 flex items-center justify-center gap-2 text-xs text-gray-400">
              <Sparkles className="w-3 h-3" />
              <span>You can change this later in settings</span>
              <Sparkles className="w-3 h-3" />
          </div>
       </div>
    </div>
  );
};
