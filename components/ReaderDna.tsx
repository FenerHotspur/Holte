
import React, { useState } from 'react';
import { generateReaderDna } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { Sparkles, Dna, RefreshCw, Download, Sliders, Palette, Activity } from 'lucide-react';

interface Props {
    booksRead: string[];
    dnaSvg?: string;
    onUpdateDna: (svg: string) => void;
    language: Language;
}

const ReaderDna: React.FC<Props> = ({ booksRead, dnaSvg, onUpdateDna, language }) => {
    const [loading, setLoading] = useState(false);
    const [palette, setPalette] = useState('default');
    const [complexity, setComplexity] = useState('medium');
    const [showControls, setShowControls] = useState(false);

    const t = translations[language].dna;

    const handleGenerate = async () => {
        if (booksRead.length === 0) return;
        setLoading(true);
        const svg = await generateReaderDna(booksRead, { palette, complexity }, language);
        if (svg) {
            onUpdateDna(svg);
        }
        setLoading(false);
        setShowControls(false);
    };

    const handleDownload = () => {
        if (!dnaSvg) return;
        const blob = new Blob([dnaSvg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `literary-dna-${Date.now()}.svg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const ControlPanel = () => (
        <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-200 dark:border-slate-700 shadow-sm mb-6 animate-slideUp">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Palette className="w-3 h-3" />
                        {t.palette}
                    </label>
                    <select 
                        value={palette}
                        onChange={(e) => setPalette(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="default">{t.palettes.default}</option>
                        <option value="neon">{t.palettes.neon}</option>
                        <option value="pastel">{t.palettes.pastel}</option>
                        <option value="dark">{t.palettes.dark}</option>
                        <option value="earth">{t.palettes.earth}</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Activity className="w-3 h-3" />
                        {t.complexity}
                    </label>
                    <select 
                        value={complexity}
                        onChange={(e) => setComplexity(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="simple">{t.complexities.simple}</option>
                        <option value="medium">{t.complexities.medium}</option>
                        <option value="complex">{t.complexities.complex}</option>
                    </select>
                </div>
            </div>
        </div>
    );

    const emptyState = (
        <div className="flex flex-col items-center justify-center h-full text-center p-8 text-gray-400">
            <Dna className="w-16 h-16 mb-4 opacity-20" />
            <h3 className="text-lg font-bold text-gray-600 dark:text-gray-300 mb-2">{t.title}</h3>
            <p className="text-sm max-w-xs mb-6">{t.desc}</p>
            
            {booksRead.length > 0 && (
                <>
                    {showControls && <ControlPanel />}
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setShowControls(!showControls)}
                            className="px-4 py-3 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-slate-700 transition-all flex items-center gap-2"
                        >
                            <Sliders className="w-4 h-4" />
                            {t.customize}
                        </button>
                        <button 
                            onClick={handleGenerate}
                            disabled={loading}
                            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-glow hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            {t.generate}
                        </button>
                    </div>
                </>
            )}
        </div>
    );

    return (
        <div className="h-full flex flex-col animate-fadeIn">
            {!dnaSvg ? (
                <div className="bg-gray-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-slate-700 h-full min-h-[400px] flex items-center justify-center">
                    {emptyState}
                </div>
            ) : (
                <div className="flex flex-col items-center">
                    <div className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-slate-700 bg-white dark:bg-slate-800 mb-6 group">
                        {loading && (
                            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-10 flex items-center justify-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                            </div>
                        )}
                        <div 
                            className="w-full h-full transition-transform duration-700 group-hover:scale-105"
                            dangerouslySetInnerHTML={{ __html: dnaSvg }} 
                        />
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                            <p className="text-white text-sm font-medium">
                                {t.visualizing} {booksRead.length} {t.count} {t.including} <span className="italic">{booksRead.slice(0, 2).join(', ')}</span>...
                            </p>
                        </div>
                    </div>
                    
                    {showControls && <ControlPanel />}

                    <div className="flex flex-wrap justify-center gap-3">
                         <button 
                            onClick={() => setShowControls(!showControls)}
                            className="px-5 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 text-sm shadow-sm"
                        >
                            <Sliders className="w-4 h-4" />
                            {t.customize}
                        </button>

                         <button 
                            onClick={handleGenerate}
                            disabled={loading}
                            className="px-5 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 text-sm shadow-sm"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            {t.evolve}
                        </button>

                        <button 
                            onClick={handleDownload}
                            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 text-sm shadow-md hover:shadow-lg"
                        >
                            <Download className="w-4 h-4" />
                            {t.download}
                        </button>
                    </div>
                </div>
            )}
            
            {booksRead.length > 0 && !dnaSvg && (
                 <div className="mt-8 grid grid-cols-2 gap-4 opacity-50 pointer-events-none select-none">
                    <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl"></div>
                    <div className="h-32 bg-gradient-to-br from-rose-400 to-orange-400 rounded-xl"></div>
                 </div>
            )}
        </div>
    );
};

export default ReaderDna;
