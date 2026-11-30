
import React from 'react';
import { Music, ExternalLink, Headphones, Disc } from 'lucide-react';

interface Props {
  query: string;
  isDarkMode?: boolean;
}

const SpotifyPlayer: React.FC<Props> = ({ query, isDarkMode = false }) => {
  // We use the search endpoint for the embed to find thematic playlists or scores
  const embedUrl = `https://open.spotify.com/embed/search/${encodeURIComponent(query)}`;
  const searchUrl = `https://open.spotify.com/search/${encodeURIComponent(query)}`;

  return (
    <div className="bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-slate-800/50 dark:to-indigo-900/10 rounded-3xl p-6 border border-slate-100 dark:border-slate-700 mt-6 animate-fadeIn shadow-inner">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-green-100 dark:bg-green-900/40 rounded-xl shadow-sm relative overflow-hidden group">
            <Headphones className="w-5 h-5 text-green-600 dark:text-green-400 relative z-10" />
            <div className="absolute inset-0 bg-green-400/20 animate-ping group-hover:animate-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <div>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0.5">Thematic Mood</h4>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{query}</p>
          </div>
        </div>
        <a 
          href={searchUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-2.5 text-slate-400 hover:text-green-500 transition-all bg-white dark:bg-slate-900 rounded-full shadow-sm border border-slate-100 dark:border-slate-800 hover:scale-110 active:scale-95"
          title="Open in Spotify App"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 bg-black group min-h-[80px]">
        {/* Real Spotify Embed */}
        <iframe
          src={embedUrl}
          width="100%"
          height="80"
          frameBorder="0"
          allowTransparency={true}
          allow="encrypted-media"
          className="rounded-xl relative z-10"
          title="Thematic Music Player"
        ></iframe>
        
        {/* Animated background if iframe is loading or empty */}
        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
            <Disc className="w-16 h-16 text-indigo-500 animate-spin-slow" />
        </div>
      </div>
      
      <div className="mt-4 flex items-center justify-center gap-3 py-2 px-4 bg-white/40 dark:bg-black/20 rounded-full border border-white/50 dark:border-white/5">
         <span className="flex gap-1">
            <span className="w-1 h-3 bg-green-500 rounded-full animate-bounce [animation-delay:0s]"></span>
            <span className="w-1 h-4 bg-green-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
            <span className="w-1 h-2 bg-green-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
         </span>
         <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-center">
           Classical & Cinematic scores for your reading quest
         </p>
      </div>
    </div>
  );
};

export default SpotifyPlayer;
