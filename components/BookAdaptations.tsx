import React, { useEffect, useState } from 'react';
import { getBookAdaptations } from '../services/geminiService';
import { FilmAdaptation, Language } from '../types';
import { translations } from '../translations';
import { Search, Clapperboard, Tv, Film, Calendar, Users, PlayCircle, User, ExternalLink } from 'lucide-react';

interface Props {
  initialBookTitle: string;
  language: Language;
  variant?: 'full' | 'embedded';
}

const BookAdaptations: React.FC<Props> = ({ initialBookTitle, language, variant = 'full' }) => {
  const [bookTitle, setBookTitle] = useState(initialBookTitle);
  const [searchedTitle, setSearchedTitle] = useState(initialBookTitle);
  const [adaptations, setAdaptations] = useState<FilmAdaptation[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const t = translations[language].cinema;
  const isEmbedded = variant === 'embedded';

  const performSearch = async (title: string) => {
    if (!title.trim()) return;
    setLoading(true);
    setSearchedTitle(title);
    const data = await getBookAdaptations(title, language);
    setAdaptations(data);
    setLoading(false);
    setHasSearched(true);
  };

  useEffect(() => {
    if (initialBookTitle) {
        performSearch(initialBookTitle);
    }
  }, [initialBookTitle]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(bookTitle);
  };

  return (
    <div className={isEmbedded ? "h-full flex flex-col" : "bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 h-full flex flex-col overflow-hidden"}>
      {/* Header Section */}
      <div className={isEmbedded ? "mb-6" : "p-6 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 z-10"}>
        <div className="flex flex-col gap-4">
            <div>
                {!isEmbedded && <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>}
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                    {t.subtitle} <span className="font-semibold text-indigo-600 dark:text-indigo-400">{searchedTitle || "..."}</span>.
                </p>
            </div>
            
            <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className={`w-full pl-12 pr-24 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-gray-400 font-medium text-gray-700 dark:text-white ${isEmbedded ? 'bg-white dark:bg-slate-900' : ''}`}
                />
                <button 
                    type="submit" 
                    disabled={loading || !bookTitle}
                    className="absolute right-2 top-2 bg-indigo-600 text-white px-5 py-1.5 rounded-lg text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-2 shadow-sm"
                >
                    {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Search"}
                </button>
            </form>
        </div>
      </div>

      {/* Content Area */}
      <div className={`flex-1 overflow-y-auto ${isEmbedded ? '' : 'p-6 bg-slate-50/50 dark:bg-slate-950/50'}`}>
        {loading && (
          <div className="grid grid-cols-1 gap-6 animate-fadeIn max-w-3xl mx-auto">
            {[1, 2].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 overflow-hidden shadow-sm flex flex-col sm:flex-row animate-pulse">
                    <div className="bg-gray-200 dark:bg-slate-700 sm:w-40 h-48 sm:h-auto shrink-0"></div>
                    <div className="p-5 flex-1 flex flex-col space-y-4">
                        <div className="space-y-2">
                            <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-3/4"></div>
                            <div className="flex gap-2">
                                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-16"></div>
                                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-12"></div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full"></div>
                            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-5/6"></div>
                        </div>
                        <div className="mt-auto pt-4 border-t border-gray-100 dark:border-slate-700">
                             <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
                        </div>
                    </div>
                </div>
            ))}
          </div>
        )}

        {!loading && !hasSearched && !searchedTitle && (
             <div className="flex flex-col items-center justify-center h-64 text-center text-gray-400 gap-3">
                <Clapperboard className="w-12 h-12 text-gray-300 dark:text-gray-600" />
                <p>Search for a book to see its screen adaptations.</p>
             </div>
        )}

        {!loading && hasSearched && adaptations.length === 0 && (
             <div className="text-center py-20 text-gray-400 flex flex-col items-center">
                <Film className="w-12 h-12 mb-3 opacity-20" />
                <p>{t.noResults}</p>
             </div>
        )}

        {/* Cards List */}
        {!loading && adaptations.length > 0 && (
            <div className="grid grid-cols-1 gap-6 animate-fadeIn max-w-3xl mx-auto">
                {adaptations.map((film, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row">
                        {/* Left: Poster Placeholder / Icon */}
                        <div className="bg-gray-900 sm:w-40 flex items-center justify-center p-6 shrink-0 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black opacity-80"></div>
                            {film.type === 'Movie' ? (
                                <Film className="w-12 h-12 text-white/50 relative z-10 group-hover:scale-110 transition-transform" />
                            ) : (
                                <Tv className="w-12 h-12 text-white/50 relative z-10 group-hover:scale-110 transition-transform" />
                            )}
                            {/* Decoration circle */}
                            <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-indigo-500/20 rounded-full blur-xl"></div>
                        </div>

                        {/* Right: Info */}
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white leading-tight mb-2">{film.title}</h3>
                                    <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                                        <span className="flex items-center gap-1.5 font-medium">
                                            <Calendar className="w-3.5 h-3.5 text-indigo-500" /> {film.year}
                                        </span>
                                        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                                        <span className="uppercase tracking-wider font-bold text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded border border-indigo-100 dark:border-indigo-900">
                                            {film.type}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                                {film.director && (
                                    <div className="bg-gray-50 dark:bg-slate-900/50 rounded-xl p-3 border border-gray-100 dark:border-slate-700">
                                        <div className="flex items-center gap-1.5 mb-1 text-gray-400">
                                            <User className="w-3 h-3" />
                                            <span className="font-bold text-[10px] uppercase tracking-wider">{t.director}</span>
                                        </div>
                                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate" title={film.director}>{film.director}</p>
                                    </div>
                                )}
                                {film.mainCast && (
                                    <div className="bg-gray-50 dark:bg-slate-900/50 rounded-xl p-3 border border-gray-100 dark:border-slate-700 sm:col-span-2">
                                         <div className="flex items-center gap-1.5 mb-1 text-gray-400">
                                            <Users className="w-3 h-3" />
                                            <span className="font-bold text-[10px] uppercase tracking-wider">{t.cast}</span>
                                        </div>
                                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-snug">{film.mainCast}</p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-auto pt-4 border-t border-gray-100 dark:border-slate-700 flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                        <PlayCircle className="w-3.5 h-3.5" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider">{t.watch}</span>
                                    </div>
                                    <a 
                                        href={`https://www.google.com/search?q=watch+${encodeURIComponent(film.title)}+${film.year}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                                    >
                                        Search Availability <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                </div>
                                <div className="text-sm font-medium text-gray-800 dark:text-gray-200 pl-0.5">
                                    {film.platforms || "VOD / Unavailable"}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default BookAdaptations;