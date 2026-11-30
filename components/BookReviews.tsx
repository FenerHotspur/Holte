import React, { useEffect, useState } from 'react';
import { getBookReviews, ReviewMode } from '../services/geminiService';
import { ReviewResult, Language } from '../types';
import { translations } from '../translations';
import { Search, Star, ExternalLink, Quote, Newspaper, Book, Archive, Sparkles } from 'lucide-react';

interface Props {
  initialBookTitle: string;
  language: Language;
}

const BookReviews: React.FC<Props> = ({ initialBookTitle, language }) => {
  const [bookTitle, setBookTitle] = useState(initialBookTitle);
  const [searchedTitle, setSearchedTitle] = useState(initialBookTitle);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<ReviewMode>('recent');
  const mt = ({
    en: { recent: 'Recent reviews', archive: 'Old newspaper reviews', archiveHint: 'How the press received the book when it first came out.' },
    tr: { recent: 'Güncel eleştiriler', archive: 'Eski gazete eleştirileri', archiveHint: 'Kitap ilk çıktığında basın onu nasıl karşıladı.' },
    da: { recent: 'Nye anmeldelser', archive: 'Gamle avisanmeldelser', archiveHint: 'Hvordan pressen tog imod bogen, da den udkom.' },
  } as any)[language] || { recent: 'Recent', archive: 'Archive', archiveHint: '' };

  const t = translations[language]?.reviews || translations['en'].reviews;

  const performSearch = async (title: string, m: ReviewMode = mode) => {
    if (!title.trim()) return;
    setLoading(true);
    setSearchedTitle(title);
    const data = await getBookReviews(title, language, m);
    setResult(data);
    setLoading(false);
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

  const renderStars = (ratingStr: string) => {
    if (ratingStr === 'N/A' || !ratingStr) return <span className="text-xs font-medium text-gray-400">N/A</span>;
    
    const match = ratingStr.match(/(\d+(\.\d+)?)/);
    if (!match) return <span className="text-xs font-medium text-gray-400">{ratingStr}</span>;

    const rating = parseFloat(match[0]);
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            stars.push(<Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />);
        } else if (i === fullStars && hasHalf) {
             stars.push(<Star key={i} className="w-3 h-3 text-amber-400/50 fill-amber-400/50" />);
        } else {
            stars.push(<Star key={i} className="w-3 h-3 text-gray-200" />);
        }
    }
    return <div className="flex">{stars}</div>;
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 h-full flex flex-col overflow-hidden">
      <div className="p-6 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 z-10">
        <div className="flex flex-col gap-4">
            <div>
                <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                <p className="text-gray-500 text-sm">
                    {t.subtitle} <span className="font-semibold text-indigo-600">{searchedTitle || "..."}</span>.
                </p>
            </div>
            
            <div className="flex gap-2 flex-wrap">
                {(['recent', 'archive'] as ReviewMode[]).map(m => (
                    <button key={m} type="button" onClick={() => { setMode(m); if (searchedTitle) performSearch(searchedTitle, m); }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${mode === m ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-100 dark:bg-slate-800 text-gray-500'}`}>
                        {m === 'recent' ? <Sparkles className="w-4 h-4" /> : <Archive className="w-4 h-4" />} {mt[m]}
                    </button>
                ))}
            </div>
            {mode === 'archive' && <p className="text-xs text-gray-500 -mt-2">{mt.archiveHint}</p>}
            <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full pl-12 pr-24 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-gray-400 font-medium text-gray-700"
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

      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
        {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-pulse">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
                                <div className="space-y-1">
                                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                                    <div className="h-3 bg-gray-200 rounded w-16"></div>
                                </div>
                            </div>
                            <div className="w-16 h-6 bg-gray-200 rounded-lg"></div>
                        </div>
                    </div>
                ))}
            </div>
        )}

        {!loading && !result && !searchedTitle && (
             <div className="flex flex-col items-center justify-center h-64 text-center text-gray-400 gap-3">
                <Book className="w-12 h-12 text-gray-300" />
                <p>Enter a book title to find reviews from the past.</p>
             </div>
        )}

        {!loading && result && result.reviews.length === 0 && (
             <div className="text-center py-20 text-gray-400 flex flex-col items-center">
                <Search className="w-10 h-10 mb-3 opacity-20" />
                <p>{t.noReviews}</p>
             </div>
        )}

        {!loading && result && (
            <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.reviews.map((review, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="bg-stone-100 p-2 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                        <Newspaper className="w-4 h-4 text-stone-500" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-sm leading-tight">{review.source}</h3>
                                        <span className="text-xs text-gray-400 font-medium font-mono mt-0.5 block">{review.date}</span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end bg-amber-50 px-2 py-1 rounded-lg border border-amber-100">
                                    {renderStars(review.rating)}
                                    <span className="text-[10px] text-amber-600 font-bold mt-0.5">{review.rating !== 'N/A' ? review.rating : ''}</span>
                                </div>
                            </div>
                            
                            <div className="relative flex-grow">
                                <Quote className="absolute -left-1 -top-2 w-6 h-6 text-indigo-100 transform -scale-x-100" />
                                <p className="text-gray-600 text-sm leading-relaxed pl-4 italic font-serif">
                                    {review.snippet}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {result.groundingLinks.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]"></div>
                            {t.sources}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {result.groundingLinks.map((link, idx) => (
                                <a 
                                    key={idx} 
                                    href={link.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 transition-colors group"
                                >
                                    <ExternalLink className="w-3 h-3 shrink-0 group-hover:scale-110 transition-transform" />
                                    <span className="truncate max-w-[200px]">{link.title}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

export default BookReviews;