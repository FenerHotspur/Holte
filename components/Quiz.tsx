
import React, { useState, useEffect } from 'react';
import { generateBookQuiz } from '../services/geminiService';
import { QuizQuestion, QuizDifficulty, Language, ChallengeMode } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { BookOpen, CheckCircle, BrainCircuit, Search, XCircle, Zap, Shield, Swords, LayoutGrid, HelpCircle, Grid3X3, Eye, Scale, Trophy, ArrowLeft, Heart, Users, Camera, PenTool, Link, Image as ImageIcon, Library } from 'lucide-react';
import LiteraryConnections from './LiteraryConnections';
import CoverJigsaw from './CoverJigsaw';
import BlurredCoverGame from './BlurredCoverGame';
import BookshelfBalancer from './BookshelfBalancer';
import CharacterShowdown from './CharacterShowdown';
import BlindDateBook from './BlindDateBook';
import LiteraryMatchmaker from './LiteraryMatchmaker';
import SixWordStory from './SixWordStory';
import StoryChain from './StoryChain';
import CaptionThis from './CaptionThis';
import ShelfiePsychoanalysis from './ShelfiePsychoanalysis';
import ScavengerHunt from './ScavengerHunt';

interface QuizCompletionData {
    xp: number;
    bookTitle: string;
    difficulty: QuizDifficulty;
    score: number;
    totalQuestions: number;
}

interface Props {
  onComplete: (data: QuizCompletionData) => void;
  onAddToWishlist?: (bookTitle: string) => void;
  onTitleSelect?: (title: string) => void;
  language: Language;
  initialBookTitle?: string;
}

const Quiz: React.FC<Props> = ({ onComplete, onAddToWishlist, onTitleSelect, language, initialBookTitle }) => {
  const [bookTitle, setBookTitle] = useState(initialBookTitle || '');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('Medium');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentStep, setCurrentStep] = useState<'INPUT' | 'QUIZ' | 'RESULT'>('INPUT');
  
  // Default to selecting mode unless a book title was passed in
  const [mode, setMode] = useState<ChallengeMode | 'SELECTOR'>(initialBookTitle ? 'TRIVIA' : 'SELECTOR');

  const [answers, setAnswers] = useState<number[]>([]);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [isAnswering, setIsAnswering] = useState(false);
  const [score, setScore] = useState(0);
  const [shake, setShake] = useState(false);

  const tRoot = translations[language] || translations['en'];
  const t = tRoot.quiz || translations['en'].quiz;

  useEffect(() => {
    if (initialBookTitle) {
        setBookTitle(initialBookTitle);
        setMode('TRIVIA');
    }
  }, [initialBookTitle]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;

    if (onTitleSelect) onTitleSelect(bookTitle);
    setLoading(true);
    const quiz = await generateBookQuiz(bookTitle, difficulty, language);
    setQuestions(quiz || []);
    setAnswers(new Array((quiz || []).length).fill(-1));
    setLoading(false);
    if (quiz && quiz.length > 0) {
        setCurrentStep('QUIZ');
        setActiveQuestionIndex(0);
        setIsAnswering(false);
    }
  };

  const handleOptionSelect = (optionIndex: number) => {
    if (isAnswering) return;
    setIsAnswering(true);

    const currentQuestion = questions[activeQuestionIndex];
    if (!currentQuestion) return;

    const isCorrect = currentQuestion.correctAnswerIndex === optionIndex;

    playSound(isCorrect ? 'correct' : 'incorrect');
    
    if (!isCorrect) {
        setShake(true);
        setTimeout(() => setShake(false), 500);
    }

    const newAnswers = [...answers];
    newAnswers[activeQuestionIndex] = optionIndex;
    setAnswers(newAnswers);

    setTimeout(() => {
      if (activeQuestionIndex < questions.length - 1) {
        setActiveQuestionIndex(prev => prev + 1);
        setIsAnswering(false);
      } else {
        finishQuiz(newAnswers);
      }
    }, 1200);
  };

  const getXpPerQuestion = (diff: QuizDifficulty) => {
    switch (diff) {
      case 'Easy': return 30;
      case 'Medium': return 50;
      case 'Hard': return 100;
      default: return 50;
    }
  };

  const finishQuiz = (finalAnswers: number[]) => {
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (q.correctAnswerIndex === finalAnswers[idx]) correctCount++;
    });
    
    setScore(correctCount);
    setCurrentStep('RESULT');
    setIsAnswering(false);
    
    if (correctCount > 0) {
        setTimeout(() => playSound('complete'), 300);
        const xpPerQ = getXpPerQuestion(difficulty);
        const xpEarned = correctCount * xpPerQ;
        
        onComplete({
            xp: xpEarned,
            bookTitle: bookTitle,
            difficulty: difficulty,
            score: correctCount,
            totalQuestions: questions.length
        });
    }
  };

  const reset = () => {
    setBookTitle('');
    setQuestions([]);
    setCurrentStep('INPUT');
    setScore(0);
    setActiveQuestionIndex(0);
    setIsAnswering(false);
    setAnswers([]);
    setMode('SELECTOR');
  };

  const handleGameComplete = (xp: number, gameTitle: string) => {
      onComplete({
          xp: xp,
          bookTitle: gameTitle,
          difficulty: 'Medium',
          score: 1,
          totalQuestions: 1
      });
  };

  const DifficultyButton = ({ level, icon: Icon, colorClass, activeClass }: { level: QuizDifficulty, icon: any, colorClass: string, activeClass: string }) => (
    <button
      type="button"
      onClick={() => setDifficulty(level)}
      className={`flex-1 py-3 px-2 rounded-xl flex flex-col items-center justify-center gap-1 border-2 transition-all duration-200 ${
        difficulty === level 
          ? activeClass 
          : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 text-gray-400 dark:text-gray-500 hover:border-gray-200 dark:hover:border-slate-600'
      }`}
    >
      <Icon className={`w-5 h-5 ${difficulty === level ? 'scale-110' : ''}`} />
      <span className="text-xs font-bold uppercase tracking-wide">{t.difficulties?.[level] || level}</span>
    </button>
  );

  const GAME_CATEGORIES = [
    {
        title: "Word & Logic Puzzles",
        games: [
            { id: 'TRIVIA', icon: HelpCircle, title: t.modeTrivia, desc: t.subtitle, color: 'indigo' },
            { id: 'CONNECTIONS', icon: LayoutGrid, title: t.modeConnections, desc: t.connectionsDesc, color: 'emerald' },
        ]
    },
    {
        title: "Visual & Design Games",
        games: [
            { id: 'JIGSAW', icon: Grid3X3, title: t.modeJigsaw, desc: t.jigsawDesc, color: 'blue' },
            { id: 'BLUR', icon: Eye, title: t.modeBlur, desc: t.blurDesc, color: 'purple' },
            { id: 'BALANCER', icon: Scale, title: t.modeBalancer, desc: t.balancerDesc, color: 'orange' },
            { id: 'SHELFIE', icon: Library, title: tRoot.shelfie?.title || "Shelfie Psychoanalysis", desc: tRoot.shelfie?.subtitle || "Analyze bookshelves", color: 'teal' },
        ]
    },
    {
        title: "Social & Opinion Games",
        games: [
            { id: 'SHOWDOWN', icon: Swords, title: t.modeShowdown, desc: t.showdownDesc, color: 'red' },
            { id: 'BLIND_DATE', icon: Heart, title: t.modeBlindDate, desc: t.blindDateDesc, color: 'rose' },
            { id: 'MATCHMAKER', icon: Users, title: t.modeMatchmaker, desc: t.matchmakerDesc, color: 'pink' },
        ]
    },
    {
        title: "Creative & Writing Games",
        games: [
            { id: 'SIX_WORD', icon: PenTool, title: tRoot.sixWord?.title || "Six Word Stories", desc: tRoot.sixWord?.subtitle || "Say more with less", color: 'cyan' },
            { id: 'STORY_CHAIN', icon: Link, title: tRoot.storyChain?.title || "Story Chain", desc: tRoot.storyChain?.subtitle || "Collaborative storytelling", color: 'violet' },
            { id: 'CAPTION', icon: ImageIcon, title: tRoot.caption?.title || "Caption This", desc: tRoot.caption?.subtitle || "Funny captions for weird art", color: 'fuchsia' },
        ]
    },
    {
        title: "Scavenger Hunts",
        games: [
            { id: 'SCAVENGER', icon: Camera, title: tRoot.scavenger?.title || "Scavenger Hunt", desc: tRoot.scavenger?.subtitle || "Find items IRL", color: 'amber' },
        ]
    }
  ];

  if (mode !== 'SELECTOR' && mode !== 'TRIVIA') {
      const exitButton = (
          <button 
            onClick={() => setMode('SELECTOR')} 
            className="absolute top-6 left-6 z-10 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white transition-colors text-sm font-bold flex items-center gap-1 bg-white/50 dark:bg-black/20 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm"
          >
              <ArrowLeft className="w-4 h-4" />
              Back
          </button>
      );

      return (
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 h-full p-6 flex flex-col relative overflow-hidden">
              {exitButton}
              {mode === 'CONNECTIONS' && <LiteraryConnections onComplete={(xp) => handleGameComplete(xp, 'Literary Connections')} language={language} />}
              {mode === 'JIGSAW' && <CoverJigsaw bookTitle={bookTitle} onComplete={(xp) => handleGameComplete(xp, 'Cover Jigsaw')} language={language} />}
              {mode === 'BLUR' && <BlurredCoverGame onComplete={(xp) => handleGameComplete(xp, 'Blurred Lines')} language={language} />}
              {mode === 'BALANCER' && <BookshelfBalancer onComplete={(xp) => handleGameComplete(xp, 'Bookshelf Balancer')} language={language} />}
              {mode === 'SHOWDOWN' && <CharacterShowdown onComplete={(xp) => handleGameComplete(xp, 'Character Showdown')} language={language} />}
              {mode === 'BLIND_DATE' && <BlindDateBook onComplete={(xp) => handleGameComplete(xp, 'Blind Date Book')} onAddToWishlist={onAddToWishlist || (() => {})} language={language} />}
              {mode === 'MATCHMAKER' && <LiteraryMatchmaker onComplete={(xp) => handleGameComplete(xp, 'Literary Matchmaker')} language={language} />}
              {mode === 'SIX_WORD' && <SixWordStory onComplete={(xp) => handleGameComplete(xp, 'Six Word Story')} language={language} />}
              {mode === 'STORY_CHAIN' && <StoryChain onComplete={(xp) => handleGameComplete(xp, 'Story Chain')} language={language} />}
              {mode === 'CAPTION' && <CaptionThis onComplete={(xp) => handleGameComplete(xp, 'Caption This')} language={language} />}
              {mode === 'SHELFIE' && <ShelfiePsychoanalysis onComplete={(xp) => handleGameComplete(xp, 'Shelfie Psychoanalysis')} language={language} />}
              {mode === 'SCAVENGER' && <ScavengerHunt onComplete={(xp) => handleGameComplete(xp, 'Scavenger Hunt')} language={language} />}
          </div>
      );
  }

  const currentQuestion = questions[activeQuestionIndex];
  const userAnswer = answers[activeQuestionIndex];
  const isCorrectSelection = isAnswering && userAnswer !== undefined && currentQuestion && userAnswer === currentQuestion.correctAnswerIndex;

  const ModeCard = ({ modeId, icon: Icon, title, desc, color }: any) => (
      <button 
        onClick={() => setMode(modeId)}
        className={`p-4 rounded-2xl border-2 transition-all text-left group h-full flex flex-col border-gray-100 dark:border-slate-700 hover:border-${color}-400 hover:bg-${color}-50 dark:hover:bg-${color}-900/10`}
      >
        <div className={`w-10 h-10 rounded-full bg-${color}-100 dark:bg-${color}-900/40 text-${color}-600 dark:text-${color}-400 flex items-center justify-center mb-3`}>
            <Icon className="w-5 h-5" />
        </div>
        <h3 className="font-bold text-gray-800 dark:text-white leading-tight">{title || "Untitled"}</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{desc || "Challenge"}</p>
      </button>
  );

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-3xl shadow-sm border transition-all duration-300 h-full flex flex-col max-w-4xl mx-auto overflow-hidden ${
        shake ? 'animate-shake border-rose-300 dark:border-rose-800' : 
        isCorrectSelection ? 'border-green-300 dark:border-green-800' : 
        'border-gray-100 dark:border-slate-800'
    }`}>
      
      <div className="flex-1 overflow-y-auto p-8 relative">
        {currentStep === 'INPUT' && (
            <div className="h-full flex flex-col">
                <div className="text-center space-y-6 mx-auto w-full">
                    {mode === 'SELECTOR' && (
                        <div className="space-y-8 animate-fadeIn mb-8">
                            <div className="text-left">
                                <h2 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">{t.modeSelector}</h2>
                                <p className="text-gray-500 dark:text-gray-400">Choose your challenge type below.</p>
                            </div>

                            {GAME_CATEGORIES.map((cat, idx) => (
                                <div key={idx}>
                                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                                        <div className="w-1 h-6 bg-indigo-500 rounded-full"></div>
                                        {cat.title}
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                        {cat.games.filter(Boolean).map(game => (
                                            <ModeCard 
                                                key={game.id}
                                                modeId={game.id} 
                                                icon={game.icon} 
                                                title={game.title} 
                                                desc={game.desc} 
                                                color={game.color} 
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {mode === 'TRIVIA' && (
                        <div className="animate-fadeIn max-w-lg mx-auto">
                            <div className="flex items-center gap-2 mb-8">
                                <button 
                                    onClick={() => setMode('SELECTOR')}
                                    className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                                >
                                    <ArrowLeft className="w-6 h-6" />
                                </button>
                                <div className="text-left">
                                    <h2 className="text-3xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                                    <p className="text-gray-500 dark:text-gray-400 mt-2">{t.subtitle}</p>
                                </div>
                            </div>
                            
                            <form onSubmit={handleGenerate} className="mt-8 text-left space-y-6">
                                <div>
                                    <label htmlFor="book-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ml-1">
                                        {t.search}
                                    </label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors" />
                                        </div>
                                        <input
                                            id="book-title"
                                            type="text"
                                            value={bookTitle}
                                            onChange={(e) => setBookTitle(e.target.value)}
                                            placeholder={t.searchPlaceholder}
                                            className="block w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none font-medium text-gray-800 dark:text-white placeholder-gray-400 shadow-sm"
                                            disabled={loading}
                                            autoFocus
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ml-1">
                                        {t.difficulty}
                                    </label>
                                    <div className="flex gap-3">
                                        <DifficultyButton 
                                            level="Easy" 
                                            icon={Shield} 
                                            colorClass="text-green-600"
                                            activeClass="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900 text-green-700 dark:text-green-400 shadow-sm"
                                        />
                                        <DifficultyButton 
                                            level="Medium" 
                                            icon={Swords} 
                                            colorClass="text-indigo-600"
                                            activeClass="bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-900 text-indigo-700 dark:text-indigo-400 shadow-sm"
                                        />
                                        <DifficultyButton 
                                            level="Hard" 
                                            icon={Zap} 
                                            colorClass="text-rose-600"
                                            activeClass="bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 shadow-sm"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2 ml-1">
                                        {t.rewards?.[difficulty] || ""}
                                    </p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || !bookTitle}
                                    className={`w-full py-4 rounded-xl font-bold transition-colors disabled:opacity-50 flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0 ${
                                        loading ? 'bg-gray-100 dark:bg-slate-800 text-gray-400 cursor-wait' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                    }`}
                                >
                                    {loading ? (
                                        <><span>{t.drafting}</span><BrainCircuit className="animate-pulse w-5 h-5"/></>
                                    ) : (
                                        t.start
                                    )}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        )}

        {currentStep === 'QUIZ' && currentQuestion && (
            <div className="space-y-8 py-4 max-w-xl mx-auto min-h-[400px] flex flex-col">
                <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800 pb-4">
                    <div className="overflow-hidden">
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white truncate max-w-xs">{bookTitle}</h2>
                        <div className="flex items-center gap-2 mt-1">
                             <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                                difficulty === 'Easy' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900' :
                                difficulty === 'Medium' ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900' :
                                'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900'
                             }`}>
                                {t.difficulties?.[difficulty] || difficulty}
                             </span>
                        </div>
                    </div>
                    <span className="text-sm font-medium text-gray-400 tabular-nums">
                         {activeQuestionIndex + 1} / {questions.length}
                    </span>
                </div>
                
                <div className="animate-fadeIn flex-1 relative">
                    {isAnswering && (
                        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
                             <div className={`transform transition-all duration-300 scale-100 px-8 py-6 rounded-3xl shadow-2xl flex flex-col items-center gap-3 backdrop-blur-md border-2 animate-popIn ${
                                 isCorrectSelection 
                                 ? 'bg-green-500/95 border-green-400 text-white shadow-green-900/20' 
                                 : 'bg-rose-500/95 border-rose-400 text-white shadow-rose-900/20'
                             }`}>
                                 {isCorrectSelection ? (
                                    <>
                                        <div className="bg-white/20 p-3 rounded-full shadow-inner"><CheckCircle className="w-10 h-10" /></div>
                                        <div className="text-center">
                                            <div className="text-3xl font-bold font-serif tracking-wide">{t.correct}</div>
                                            <div className="text-sm font-bold opacity-90 uppercase tracking-wider mt-1">+{getXpPerQuestion(difficulty)} XP</div>
                                        </div>
                                    </>
                                 ) : (
                                    <>
                                        <div className="bg-white/20 p-3 rounded-full shadow-inner"><XCircle className="w-10 h-10" /></div>
                                        <div className="text-center">
                                            <div className="text-3xl font-bold font-serif tracking-wide">{t.incorrect}</div>
                                            <div className="text-sm font-bold opacity-90 uppercase tracking-wider mt-1">Try Again</div>
                                        </div>
                                    </>
                                 )}
                             </div>
                        </div>
                    )}

                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-8 leading-relaxed">
                        {currentQuestion.question}
                    </h3>
                    <div className="grid gap-3">
                        {currentQuestion.options.map((opt, optIdx) => {
                            let stateClass = 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700';
                            const isSelected = answers[activeQuestionIndex] === optIdx;
                            const isCorrectAnswer = currentQuestion.correctAnswerIndex === optIdx;

                            if (isAnswering) {
                                if (isCorrectAnswer) {
                                    stateClass = 'bg-green-50 dark:bg-green-900/20 border-green-500 text-green-800 dark:text-green-400 font-bold ring-1 ring-green-500';
                                } else if (isSelected && !isCorrectAnswer) {
                                    stateClass = 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 opacity-80';
                                } else {
                                    stateClass = 'bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-800 text-gray-400 opacity-50';
                                }
                            }

                            return (
                                <button
                                    key={optIdx}
                                    onClick={() => handleOptionSelect(optIdx)}
                                    disabled={isAnswering}
                                    className={`p-4 rounded-xl text-left text-base font-medium transition-all border-2 relative overflow-hidden ${stateClass} ${!isAnswering && 'hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm hover:scale-[1.01]'}`}
                                >
                                    <div className="flex justify-between items-center relative z-10">
                                        <span className="pr-8">{opt}</span>
                                        {isAnswering && isCorrectAnswer && (
                                            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-500 shrink-0 animate-popIn" />
                                        )}
                                        {isAnswering && isSelected && !isCorrectAnswer && (
                                            <XCircle className="w-5 h-5 text-red-500 shrink-0 animate-popIn" />
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
                
                <div className="w-full h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden mt-auto">
                    <div 
                        className="h-full bg-indigo-500 transition-all duration-500 ease-out"
                        style={{ width: `${((activeQuestionIndex + 1) / questions.length) * 100}%` }}
                    ></div>
                </div>
            </div>
        )}

        {currentStep === 'RESULT' && (
            <div className="text-center space-y-6 py-4 animate-slideUp">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg ${score === questions.length ? 'bg-green-100 dark:bg-green-900/20 text-green-600 ring-4 ring-green-50 dark:ring-green-900/20' : 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 ring-4 ring-indigo-50 dark:ring-indigo-900/20'}`}>
                    {score === questions.length ? <CheckCircle className="w-12 h-12"/> : <BookOpen className="w-12 h-12"/>}
                </div>
                
                <div>
                    <h2 className="text-4xl font-serif font-bold text-gray-800 dark:text-white mb-2">
                        {score}/{questions.length} {t.correct}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">
                        {t.earned} <span className="font-bold text-indigo-600 dark:text-indigo-400">+{score * getXpPerQuestion(difficulty)} XP</span>
                    </p>
                </div>

                <div className="mt-8 space-y-4 text-left max-w-xl mx-auto">
                    <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 border-b border-gray-100 dark:border-slate-700 pb-2">{t.review}</h3>
                    {questions.map((q, idx) => (
                        <div key={idx} className={`p-4 rounded-xl border ${answers[idx] === q.correctAnswerIndex ? 'bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900/30' : 'bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-900/30'}`}>
                            <div className="flex gap-3">
                                <div className="mt-0.5">
                                    {answers[idx] === q.correctAnswerIndex ? <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" /> : <XCircle className="w-5 h-5 text-red-500" />}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-800 dark:text-gray-200 mb-2 text-sm">{q.question}</p>
                                    <div className="text-sm space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs uppercase font-bold text-gray-400">{t.youSelected}</span>
                                            <span className={`font-medium ${answers[idx] === q.correctAnswerIndex ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400 line-through'}`}>
                                                {q.options[answers[idx]] || "None"}
                                            </span>
                                        </div>
                                        {answers[idx] !== q.correctAnswerIndex && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs uppercase font-bold text-gray-400">{t.correctAnswer}</span>
                                                <span className="font-medium text-green-700 dark:text-green-400">
                                                    {q.options[q.correctAnswerIndex]}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-8 pb-4">
                    <button
                        onClick={reset}
                        className="px-8 py-3 bg-gray-800 dark:bg-indigo-600 text-white rounded-full font-medium hover:bg-black dark:hover:bg-indigo-700 transition-colors w-full md:w-auto"
                    >
                        {t.readAnother}
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;
