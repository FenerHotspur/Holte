
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, Language } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Send, Hash, MessageSquare, Users, MoreVertical, Smile, Shield } from 'lucide-react';

interface Props {
  user: UserProfile;
  language: Language;
}

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

interface Channel {
  id: string;
  name: string;
  description: string;
  category: 'General' | 'Genre' | 'Topic';
}

const CHANNELS: Channel[] = [
  { id: 'general', name: 'general', description: 'General book discussions', category: 'General' },
  { id: 'fantasy', name: 'fantasy-club', description: 'Wizards, dragons, and magic systems', category: 'Genre' },
  { id: 'scifi', name: 'scifi-future', description: 'Space operas and cyberpunk', category: 'Genre' },
  { id: 'classics', name: 'classics', description: 'Jane Austen to Dostoyevsky', category: 'Genre' },
  { id: 'recommendations', name: 'recommendations', description: 'Ask for your next read', category: 'Topic' },
  { id: 'spoilers', name: 'spoiler-zone', description: 'Plot twists discussion (Beware!)', category: 'Topic' },
];

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'general': [
    { id: '1', userId: 'u1', userName: 'Alice', userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Alice', text: "Has anyone started the new release by Ishiguro yet?", timestamp: '10:42 AM', isMe: false },
    { id: '2', userId: 'u2', userName: 'Bob', userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Bob', text: "It's on my list! Still finishing Dune though.", timestamp: '10:45 AM', isMe: false },
  ],
  'fantasy': [
    { id: '3', userId: 'u3', userName: 'GandalfFan', userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Wiz', text: "The magic system in Mistborn is wild.", timestamp: 'Yesterday', isMe: false },
  ],
  'scifi': [
    { id: '4', userId: 'u4', userName: 'StarWalker', userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Star', text: "Three Body Problem blew my mind.", timestamp: '09:15 AM', isMe: false },
  ]
};

const MOCK_RESPONSES = [
    "I totally agree with that!",
    "That's such a good point.",
    "Have you read the sequel?",
    "I couldn't put that book down.",
    "Honestly, I preferred the movie adaptation.",
    "Adding that to my TBR list right now.",
    "The character development was amazing.",
    "Wait, what chapter are you on? No spoilers!",
    "Classic choice.",
    "Anyone want to buddy read this?"
];

const CommunityChat: React.FC<Props> = ({ user, language }) => {
  const [activeChannel, setActiveChannel] = useState<string>('general');
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [onlineCount, setOnlineCount] = useState(142);

  const t = translations[language].community;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeChannel]);

  // Simulate random incoming messages
  useEffect(() => {
    const interval = setInterval(() => {
      const shouldReceive = Math.random() > 0.7; // 30% chance every 8 seconds
      if (shouldReceive) {
         simulateIncomingMessage();
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [activeChannel]);

  const simulateIncomingMessage = () => {
    const randomUser = {
        name: ['Sarah', 'Mike', 'BookLover99', 'ReaderX', 'NovelNancy'][Math.floor(Math.random() * 5)],
        avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${Math.random()}`
    };
    
    const text = MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)];
    
    const newMessage: ChatMessage = {
        id: Date.now().toString(),
        userId: `user_${Math.random()}`,
        userName: randomUser.name,
        userAvatar: randomUser.avatar,
        text: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: false
    };

    setMessages(prev => ({
        ...prev,
        [activeChannel]: [...(prev[activeChannel] || []), newMessage]
    }));
    
    // Subtle notification sound for incoming
    // playSound('click'); 
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage: ChatMessage = {
        id: Date.now().toString(),
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar || '',
        text: inputText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true
    };

    playSound('click');
    
    setMessages(prev => ({
        ...prev,
        [activeChannel]: [...(prev[activeChannel] || []), newMessage]
    }));
    setInputText('');

    // Simulate a reply shortly after
    setIsTyping(true);
    setTimeout(() => {
        setIsTyping(false);
        simulateIncomingMessage();
    }, 2500 + Math.random() * 2000);
  };

  const currentMessages = messages[activeChannel] || [];
  const currentChannelInfo = CHANNELS.find(c => c.id === activeChannel);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 h-full flex overflow-hidden">
      
      {/* Channels Sidebar - Hidden on very small screens */}
      <div className="w-64 bg-gray-50 dark:bg-slate-950 border-r border-gray-100 dark:border-slate-800 flex flex-col hidden md:flex">
         <div className="p-5 border-b border-gray-100 dark:border-slate-800">
            <h2 className="font-serif font-bold text-xl text-gray-800 dark:text-white">{t.title}</h2>
            <div className="flex items-center gap-2 mt-1 text-xs font-medium text-green-600 dark:text-green-400">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                {onlineCount} {t.online}
            </div>
         </div>
         
         <div className="flex-1 overflow-y-auto p-3 space-y-6">
            {['General', 'Genre', 'Topic'].map(category => (
                <div key={category}>
                    <h3 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{category}</h3>
                    <div className="space-y-1">
                        {CHANNELS.filter(c => c.category === category).map(channel => (
                            <button
                                key={channel.id}
                                onClick={() => setActiveChannel(channel.id)}
                                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    activeChannel === channel.id 
                                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-900 hover:text-gray-900 dark:hover:text-gray-200'
                                }`}
                            >
                                <Hash className={`w-4 h-4 ${activeChannel === channel.id ? 'text-indigo-500' : 'text-gray-400'}`} />
                                <span className="truncate">{channel.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ))}
         </div>

         {/* User mini card */}
         <div className="p-4 bg-gray-100 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 flex items-center gap-3">
             <img src={user.avatar} alt="Me" className="w-8 h-8 rounded-full bg-white" />
             <div className="flex-1 min-w-0">
                 <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{user.name}</div>
                 <div className="text-xs text-gray-500 dark:text-gray-400">#{user.id.substring(0, 6)}</div>
             </div>
         </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
        
        {/* Mobile Header / Desktop Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between shadow-sm z-10">
            <div className="flex items-center gap-3">
                <Hash className="w-6 h-6 text-gray-400" />
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{currentChannelInfo?.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">{currentChannelInfo?.description}</p>
                </div>
            </div>
            <div className="flex items-center gap-3 text-gray-400">
                <button className="hover:text-gray-600 dark:hover:text-gray-300 p-2 rounded-full hover:bg-gray-50 dark:hover:bg-slate-800">
                    <Users className="w-5 h-5" />
                </button>
                <button className="hover:text-gray-600 dark:hover:text-gray-300 p-2 rounded-full hover:bg-gray-50 dark:hover:bg-slate-800 md:hidden">
                    <MoreVertical className="w-5 h-5" />
                </button>
            </div>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#fdfbf7] dark:bg-[#0B1120]">
            {currentMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-50">
                    <MessageSquare className="w-12 h-12 mb-2" />
                    <p>Start the conversation!</p>
                </div>
            ) : (
                currentMessages.map((msg) => (
                    <div key={msg.id} className={`flex gap-4 group ${msg.isMe ? 'flex-row-reverse' : ''}`}>
                        <div className="flex-shrink-0 self-end">
                            <img 
                                src={msg.userAvatar} 
                                alt={msg.userName} 
                                className="w-8 h-8 rounded-full bg-gray-200 border border-gray-200 dark:border-slate-700" 
                            />
                        </div>
                        <div className={`flex flex-col max-w-[75%] ${msg.isMe ? 'items-end' : 'items-start'}`}>
                            <div className="flex items-baseline gap-2 mb-1 px-1">
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{msg.userName}</span>
                                <span className="text-[10px] text-gray-400">{msg.timestamp}</span>
                            </div>
                            <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                msg.isMe 
                                ? 'bg-indigo-600 text-white rounded-br-none' 
                                : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 border border-gray-100 dark:border-slate-700 rounded-bl-none'
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    </div>
                ))
            )}
            {isTyping && (
                 <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-800 flex-shrink-0"></div>
                    <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-bl-none flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                    </div>
                 </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800">
            <form onSubmit={handleSendMessage} className="flex gap-2 items-center bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl p-2 focus-within:border-indigo-300 dark:focus-within:border-indigo-700 focus-within:ring-4 focus-within:ring-indigo-100 dark:focus-within:ring-indigo-900/20 transition-all">
                <button type="button" className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                    <Smile className="w-5 h-5" />
                </button>
                <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`${t.placeholder} #${currentChannelInfo?.name}`}
                    className="flex-1 bg-transparent border-none focus:ring-0 text-gray-800 dark:text-gray-100 placeholder-gray-400 text-sm font-medium h-full py-2"
                />
                <button 
                    type="submit" 
                    disabled={!inputText.trim()}
                    className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
                >
                    <Send className="w-4 h-4" />
                </button>
            </form>
            <div className="text-center mt-2">
                 <p className="text-[10px] text-gray-400 flex items-center justify-center gap-1">
                    <Shield className="w-3 h-3" />
                    Community guidelines apply. Be kind to fellow readers.
                 </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityChat;
