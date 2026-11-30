
import React, { useState, useEffect, useRef } from 'react';
import { Play, SkipForward, BookOpen, BrainCircuit, Map, Trophy, Star, ArrowRight } from 'lucide-react';
import { playSound } from '../utils/soundEffects';

interface Props {
  onComplete: () => void;
}

const FilmGrain = () => (
  <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden opacity-30 mix-blend-overlay">
    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] animate-film-grain"></div>
    {/* Vertical scratches */}
    <div className="absolute top-0 left-[10%] w-[1px] h-full bg-white/40 animate-scratch-1"></div>
    <div className="absolute top-0 right-[20%] w-[2px] h-full bg-white/20 animate-scratch-2"></div>
  </div>
);

const Vignette = () => (
  <div className="absolute inset-0 pointer-events-none z-40 bg-[radial-gradient(circle,transparent_50%,black_100%)]"></div>
);

const Intertitle = ({ text, subtext }: { text: string, subtext?: string }) => (
  <div className="flex flex-col items-center justify-center h-full w-full bg-black text-white p-8 text-center border-4 border-double border-white/80 m-4 box-border animate-jitter">
    <div className="border-t-2 border-b-2 border-white/50 py-8 w-full">
      <h2 className="text-4xl md:text-6xl font-serif tracking-widest font-bold uppercase mb-4 drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]">
        {text}
      </h2>
      {subtext && (
        <p className="text-xl md:text-2xl font-serif italic tracking-wide mt-4">
          {subtext}
        </p>
      )}
    </div>
    <div className="mt-8 text-sm font-mono uppercase tracking-[0.3em]">
      Holte Productions
    </div>
  </div>
);

export const OrientationFilm: React.FC<Props> = ({ onComplete }) => {
  const [scene, setScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);

  // Scenes configuration
  const scenes = [
    { type: 'countdown', duration: 3500 },
    { type: 'title', title: "Welcome to", subtitle: "The Holte", duration: 4000 },
    { type: 'act1', text: "Read Books...", duration: 4000 },
    { type: 'act2', text: "...Answer Riddles...", duration: 4000 },
    { type: 'act3', text: "...And Grow Strong!", duration: 4000 },
    { type: 'map', text: "Explore the World", duration: 4000 },
    { type: 'end', title: "Your Journey", subtitle: "Begins Now!", duration: 999999 } // Stays until clicked
  ];

  useEffect(() => {
    if (!isPlaying) return;

    let timer: ReturnType<typeof setTimeout>;

    const advanceScene = () => {
      if (scene < scenes.length - 1) {
        setScene(prev => prev + 1);
      }
    };

    if (scenes[scene].type === 'countdown') {
      // Countdown logic
      const countInterval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countInterval);
            advanceScene();
            return 3; 
          }
          playSound('click');
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(countInterval);
    } else {
      // Normal scene transition
      timer = setTimeout(() => {
        advanceScene();
      }, scenes[scene].duration);
    }

    return () => clearTimeout(timer);
  }, [scene, isPlaying]);

  const startFilm = () => {
    setIsPlaying(true);
    playSound('click');
    // Request fullscreen for immersion if possible (optional, often blocked without direct user interaction)
    if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => {});
    }
  };

  const skip = () => {
    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
    }
    onComplete();
  };

  // Render Scene Content
  const renderContent = () => {
    const current = scenes[scene];

    switch (current.type) {
      case 'countdown':
        return (
          <div className="flex items-center justify-center h-full bg-[#333] text-[#f0f0f0]">
            <div className="relative w-64 h-64 rounded-full border-[20px] border-[#f0f0f0] flex items-center justify-center animate-spin-slow">
               <div className="w-full h-[2px] bg-black absolute top-1/2 left-0 transform -rotate-45"></div>
               <div className="w-full h-[2px] bg-black absolute top-1/2 left-0 transform rotate-45"></div>
               <span className="text-9xl font-bold font-mono relative z-10 animate-ping-slow">{countdown}</span>
            </div>
          </div>
        );
      case 'title':
        return <Intertitle text={current.title!} subtext={current.subtitle} />;
      case 'end':
        return (
            <div className="flex flex-col items-center justify-center h-full bg-black text-white border-4 border-white/80 m-4 p-8 text-center animate-jitter">
                <h2 className="text-5xl font-serif font-bold mb-8 uppercase tracking-widest">{current.title}</h2>
                <h3 className="text-3xl font-serif italic mb-12">{current.subtitle}</h3>
                <button 
                    onClick={skip}
                    className="px-8 py-4 bg-white text-black font-bold text-xl rounded-full hover:scale-110 transition-transform animate-rubber-hose border-4 border-double border-black ring-4 ring-white"
                >
                    Start Reading
                </button>
            </div>
        );
      case 'act1': // Read Books
        return (
          <div className="flex flex-col items-center justify-center h-full bg-[#e8e0cc] text-black animate-jitter">
             <div className="relative mb-8">
                <BookOpen className="w-48 h-48 text-black animate-book-flap" strokeWidth={1.5} />
                <div className="absolute top-0 right-0 animate-bounce-delay">
                    <Star className="w-12 h-12 text-black fill-black" />
                </div>
             </div>
             <h2 className="text-4xl font-serif font-bold uppercase tracking-widest border-b-4 border-black pb-2">{current.text}</h2>
          </div>
        );
      case 'act2': // Answer Riddles
        return (
          <div className="flex flex-col items-center justify-center h-full bg-[#e8e0cc] text-black animate-jitter">
             <div className="flex gap-8 mb-8 items-center">
                <BrainCircuit className="w-32 h-32 text-black animate-wobble" strokeWidth={1.5} />
                <div className="text-9xl font-serif font-bold animate-rubber-hose">?</div>
             </div>
             <h2 className="text-4xl font-serif font-bold uppercase tracking-widest border-b-4 border-black pb-2">{current.text}</h2>
          </div>
        );
      case 'act3': // Level Up
        return (
          <div className="flex flex-col items-center justify-center h-full bg-[#e8e0cc] text-black animate-jitter">
             <div className="relative mb-12">
                <Trophy className="w-40 h-40 text-black animate-grow-shrink" strokeWidth={2} />
                <div className="absolute -top-8 -right-8 animate-spin-slow">
                    <div className="w-20 h-20 border-4 border-black rounded-full border-dashed"></div>
                </div>
             </div>
             <h2 className="text-4xl font-serif font-bold uppercase tracking-widest border-b-4 border-black pb-2">{current.text}</h2>
          </div>
        );
      case 'map': // Map
        return (
          <div className="flex flex-col items-center justify-center h-full bg-[#e8e0cc] text-black animate-jitter">
             <div className="relative mb-8 w-full max-w-md h-64 bg-white border-4 border-black flex items-center justify-center overflow-hidden">
                <Map className="w-full h-full opacity-20 absolute" />
                <div className="absolute inset-0 border-2 border-black m-2 border-dashed"></div>
                <div className="absolute bottom-4 left-4 animate-walk-path">
                    <div className="w-8 h-12 bg-black rounded-full animate-rubber-hose"></div>
                </div>
             </div>
             <h2 className="text-4xl font-serif font-bold uppercase tracking-widest border-b-4 border-black pb-2">{current.text}</h2>
          </div>
        );
      default:
        return null;
    }
  };

  if (!isPlaying) {
      return (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#e8e0cc] p-8 rounded-sm border-8 border-double border-black shadow-2xl max-w-lg text-center relative overflow-hidden group cursor-pointer" onClick={startFilm}>
                <FilmGrain />
                <div className="relative z-10">
                    <h1 className="text-4xl font-serif font-bold mb-2 text-black uppercase tracking-widest">Holte</h1>
                    <div className="w-full h-1 bg-black mb-6"></div>
                    <p className="text-xl font-serif italic mb-8 text-gray-800">"A Moving Picture Guide"</p>
                    
                    <button className="px-8 py-3 bg-black text-[#e8e0cc] font-bold uppercase tracking-widest text-lg hover:scale-105 transition-transform flex items-center justify-center gap-3 mx-auto">
                        <Play className="w-6 h-6 fill-current" />
                        Play Reel
                    </button>
                    
                    <button 
                        onClick={(e) => { e.stopPropagation(); skip(); }}
                        className="mt-6 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-black underline"
                    >
                        Skip to Library
                    </button>
                </div>
            </div>
        </div>
      );
  }

  return (
    <div ref={containerRef} className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden cursor-none">
      {/* CSS Styles for Animation - Scoped to this component's runtime */}
      <style>{`
        @keyframes film-grain {
          0%, 100% { background-position: 0 0; }
          20% { background-position: 20% 20%; }
          40% { background-position: -20% -20%; }
          60% { background-position: 20% -20%; }
          80% { background-position: -20% 20%; }
        }
        @keyframes scratch-1 {
          0%, 100% { opacity: 0; transform: translateX(0); }
          10% { opacity: 0.5; transform: translateX(10px); }
          12% { opacity: 0; }
          50% { opacity: 0; transform: translateX(-30px); }
          52% { opacity: 0.3; }
          54% { opacity: 0; }
        }
        @keyframes scratch-2 {
          0%, 100% { opacity: 0; }
          30% { opacity: 0; }
          32% { opacity: 0.4; transform: translateX(5px); }
          34% { opacity: 0; }
          80% { opacity: 0; }
          82% { opacity: 0.6; transform: translateX(-10px); }
          84% { opacity: 0; }
        }
        @keyframes jitter {
          0% { transform: translate(0, 0) rotate(0deg); filter: blur(0.5px) contrast(1.2) sepia(0.8) brightness(0.9); }
          25% { transform: translate(1px, 1px) rotate(0.2deg); filter: blur(0.6px) contrast(1.4) sepia(0.7) brightness(1.1); }
          50% { transform: translate(-1px, -0.5px) rotate(-0.1deg); filter: blur(0.4px) contrast(1.1) sepia(0.9) brightness(0.8); }
          75% { transform: translate(0.5px, -1px) rotate(0.1deg); filter: blur(0.5px) contrast(1.3) sepia(0.8) brightness(1.0); }
          100% { transform: translate(0, 0) rotate(0deg); filter: blur(0.5px) contrast(1.2) sepia(0.8) brightness(0.9); }
        }
        @keyframes rubber-hose {
          0% { transform: scaleY(1) scaleX(1) translateY(0); }
          50% { transform: scaleY(0.9) scaleX(1.1) translateY(5px); }
          100% { transform: scaleY(1) scaleX(1) translateY(0); }
        }
        @keyframes book-flap {
          0% { transform: scaleX(1); }
          50% { transform: scaleX(0.1); }
          100% { transform: scaleX(1); }
        }
        @keyframes walk-path {
            0% { transform: translate(0, 0); }
            25% { transform: translate(50px, -20px); }
            50% { transform: translate(100px, 0px); }
            75% { transform: translate(150px, -30px); }
            100% { transform: translate(200px, 0); }
        }
        @keyframes grow-shrink {
            0% { transform: scale(1); }
            50% { transform: scale(1.2); }
            100% { transform: scale(1); }
        }
        .animate-film-grain { animation: film-grain 0.5s steps(5) infinite; }
        .animate-scratch-1 { animation: scratch-1 2s infinite linear; }
        .animate-scratch-2 { animation: scratch-2 3.5s infinite linear; }
        .animate-jitter { animation: jitter 0.2s infinite steps(4); }
        .animate-rubber-hose { animation: rubber-hose 0.6s infinite ease-in-out; }
        .animate-book-flap { animation: book-flap 0.5s infinite ease-in-out; }
        .animate-walk-path { animation: walk-path 4s linear infinite; }
        .animate-grow-shrink { animation: grow-shrink 1s infinite ease-in-out; }
        .animate-spin-slow { animation: spin 4s linear infinite; }
        .animate-ping-slow { animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
      `}</style>

      <div className="relative w-full h-full max-w-4xl max-h-[80vh] aspect-[4/3] bg-black overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.9)] border-8 border-black ring-4 ring-[#333]">
        <FilmGrain />
        <Vignette />
        
        {/* Screen Content */}
        <div className="absolute inset-0 z-10">
            {renderContent()}
        </div>

        {/* Projector flickering brightness overlay */}
        <div className="absolute inset-0 z-30 bg-white opacity-5 animate-pulse pointer-events-none mix-blend-overlay"></div>

        {/* Skip Button (Hidden but accessible) */}
        <button 
            onClick={skip}
            className="absolute bottom-4 right-4 z-50 text-white/30 hover:text-white font-mono text-xs uppercase tracking-widest border border-white/20 hover:border-white px-4 py-2 rounded-full transition-all"
        >
            <div className="flex items-center gap-2">
                Skip Reel <SkipForward className="w-3 h-3" />
            </div>
        </button>
      </div>
    </div>
  );
};
