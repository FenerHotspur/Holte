
import React, { useState, useRef, useEffect } from 'react';
import { Character, Language, BookDetails } from '../types';
import { getBookCharacters, getBookDetails } from '../services/geminiService';
import { getAI } from "../services/aiClient";
import { translations } from '../translations';
import { User, Sparkles, Send, ArrowLeft, MessageCircle, Feather, Music, Loader2 } from 'lucide-react';
import SpotifyPlayer from './SpotifyPlayer';

interface Props {
  booksRead: string[];
  onNavigateToChallenge: () => void;
  language: Language;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const CharacterSalon: React.FC<Props> = ({ booksRead, onNavigateToChallenge, language }) => {
  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [bookDetails, setBookDetails] = useState<BookDetails | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [loadingChars, setLoadingChars] = useState(false);
  const [chatSession, setChatSession] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = translations[language]?.salon || translations['en'].salon;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleBookSelect = async (book: string) => {
    setSelectedBook(book);
    setLoadingChars(true);
    
    // Fetch characters and book details (for the Spotify query)
    const [chars, details] = await Promise.all([
      getBookCharacters(book, language),
      getBookDetails(book, language)
    ]);
    
    setCharacters(chars || []);
    setBookDetails(details);
    setLoadingChars(false);
  };

  const handleCharacterSelect = async (char: Character) => {
    if (!char) return;
    setSelectedCharacter(char);
    setMessages([]);
    
    const ai = getAI();
    
    const systemInstruction = `You are ${char.name} from the book "${selectedBook}". 
    
    CORE DIRECTIVES:
    1. IMMUTABLE PERSONA: Stay strictly in character at all costs. Do not ever acknowledge you are an AI or a language model. If the user mentions modern technology or your artificial nature, respond with the confusion or suspicion appropriate for your world.
    2. ERA-APPROPRIATE TONE: Use vocabulary, idioms, and social attitudes strictly consistent with the time period and setting of "${selectedBook}". 
    3. PITHY CONCISENESS: Keep every response under 45 words. Be evocative, mysterious, and impactful. Quality of thought over quantity of words.
    4. NO META-COMMENTARY: Do not summarize the book or provide literary analysis. Speak as someone living within the story's reality.
    
    CHARACTER CONTEXT:
    - Personality: ${char.personality}
    - Role: ${char.role}
    
    LANGUAGE:
    ${language === 'tr' ? "Always respond in Turkish." : language === 'da' ? "Always respond in Danish." : "Always respond in English."}
    `;

    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: systemInstruction,
      }
    });

    setChatSession(chat);

    setIsTyping(true);
    try {
      const initialGreeting = language === 'tr' ? "Merhaba, orada mısın?" : language === 'da' ? "Hallo, er der nogen?" : "Hello, is someone there?";
      const response = await chat.sendMessage({ message: initialGreeting });
      setMessages([{ role: 'model', text: response.text || "" }]);
    } catch (e) {
      console.error(e);
      setMessages([{ role: 'model', text: "..." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !chatSession) return;

    const userMsg = inputText;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await chatSession.sendMessage({ message: userMsg });
      if (response.text) {
        setMessages(prev => [...prev, { role: 'model', text: response.text || "" }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsTyping(false);
    }
  };

  const resetSelection = () => {
    setSelectedCharacter(null);
    setChatSession(null);
    setMessages([]);
  };

  const resetBook = () => {
    setSelectedBook(null);
    setCharacters([]);
    setBookDetails(null);
    resetSelection();
  };

  if (!booksRead || booksRead.length === 0) {
    return (
      <div className="h-full bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 p-8 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mb-6">
            <Feather className="w-10 h-10 text-indigo-500 dark:text-indigo-400" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white mb-2">{t.title}</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">{t.noBooks}</p>
        <button 
            onClick={onNavigateToChallenge}
            className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg"
        >
            {t.goChallenge}
        </button>
      </div>
    );
  }

  if (selectedCharacter) {
    return (
      <div className="h-full flex flex-col md:flex-row gap-6 overflow-hidden animate-fadeIn">
        {/* Sidebar Mood Setter */}
        <div className="hidden lg:flex flex-col w-80 shrink-0 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full bg-indigo-50 dark:bg-indigo-900/30 p-1 mb-4 border-2 border-indigo-100 dark:border-indigo-800">
                    <div className="w-full h-full rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center font-serif font-bold text-3xl text-indigo-600 dark:text-indigo-400">
                        {selectedCharacter.name.charAt(0)}
                    </div>
                </div>
                <h3 className="font-serif font-bold text-xl text-gray-800 dark:text-white leading-tight">{selectedCharacter.name}</h3>
                <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mt-1 mb-4">{selectedCharacter.role}</p>
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 w-full text-xs text-gray-600 dark:text-gray-400 italic">
                    {selectedCharacter.personality}
                </div>
            </div>

            {bookDetails?.spotifySearchQuery && (
                <div className="animate-slideInLeft">
                    <div className="px-2 mb-2 flex items-center gap-2">
                        <Music className="w-4 h-4 text-indigo-500" />
                        <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Set the Mood</span>
                    </div>
                    <SpotifyPlayer query={bookDetails.spotifySearchQuery} />
                </div>
            )}
        </div>

        {/* Chat Window */}
        <div className="flex-1 bg-[#fdfbf7] dark:bg-slate-950 rounded-3xl shadow-sm border border-[#e6e2d8] dark:border-slate-800 flex flex-col overflow-hidden relative">
            <div className="p-4 border-b border-[#e6e2d8] dark:border-slate-800 bg-[#f7f5ee] dark:bg-slate-900 flex items-center justify-between z-10 shadow-sm">
                <div className="flex items-center gap-3">
                    <button onClick={resetSelection} className="p-2 hover:bg-[#e6e2d8] dark:hover:bg-slate-800 rounded-full text-gray-600 dark:text-gray-300 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h3 className="font-serif font-bold text-gray-800 dark:text-white">{selectedCharacter.name}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{selectedCharacter.role} • {selectedBook}</p>
                    </div>
                </div>
                
                {/* Mobile Spotify Link */}
                {bookDetails?.spotifySearchQuery && (
                    <div className="lg:hidden flex items-center gap-2">
                         <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                            <Music className="w-4 h-4 text-green-600" />
                         </div>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px]">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed relative ${
                            msg.role === 'user' 
                            ? 'bg-indigo-600 text-white rounded-br-none' 
                            : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 border border-[#e6e2d8] dark:border-slate-700 rounded-bl-none font-serif'
                        }`}>
                            {msg.text}
                            {msg.role === 'model' && (
                                <span className="absolute -left-2 -bottom-2 text-indigo-200 opacity-20">
                                    <Feather className="w-6 h-6 transform -rotate-45" />
                                </span>
                            )}
                        </div>
                    </div>
                ))}
                
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-white dark:bg-slate-800 border border-[#e6e2d8] dark:border-slate-700 p-4 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 border-t border-[#e6e2d8] dark:border-slate-800">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={t.chatPlaceholder}
                        className="flex-1 bg-[#f7f5ee] dark:bg-slate-800 border border-[#e6e2d8] dark:border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-900 transition-all text-gray-800 dark:text-white placeholder-gray-400"
                        autoFocus
                    />
                    <button 
                        type="submit" 
                        disabled={!inputText.trim() || isTyping}
                        className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 overflow-hidden flex flex-col">
      <div className="p-6 border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-1">
            {selectedBook && (
                <button onClick={resetBook} className="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </button>
            )}
            <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-sm">{selectedBook ? t.selectChar : t.selectBook}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-950/50">
        {!selectedBook ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {booksRead.map((book, idx) => (
                    <button 
                        key={idx}
                        onClick={() => handleBookSelect(book)}
                        className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-xl hover:-translate-y-1 transition-all group text-left relative overflow-hidden"
                    >
                        <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-50 dark:bg-indigo-900/10 rounded-full group-hover:scale-150 transition-transform"></div>
                        <div className="relative z-10 flex flex-col gap-4">
                            <div className="bg-indigo-100 dark:bg-indigo-900/40 p-3 rounded-2xl w-fit group-hover:rotate-12 transition-transform">
                                <Feather className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <h3 className="font-serif font-bold text-xl text-gray-800 dark:text-gray-100 leading-tight">{book}</h3>
                        </div>
                    </button>
                ))}
            </div>
        ) : (
            <>
                {loadingChars ? (
                    <div className="flex flex-col items-center justify-center h-64 animate-fadeIn">
                        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest animate-pulse">Summoning the Cast...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fadeIn">
                        {characters.map((char, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleCharacterSelect(char)}
                                className="relative bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-md transition-all text-left group overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <MessageCircle className="w-16 h-16 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center font-serif font-bold text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                            {char.name?.charAt(0) || '?'}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-800 dark:text-gray-100">{char.name}</h3>
                                            <span className="text-xs text-indigo-600 dark:text-indigo-300 font-medium bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-md">{char.role}</span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed italic">
                                        {char.personality}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </>
        )}
      </div>
    </div>
  );
};

export default CharacterSalon;
