import React, { useState, useEffect } from 'react';
import { UserProfile, Language, MarginaliaNote, VisibilityScope, Friend } from '../types';
import { translations } from '../translations';
import { playSound } from '../utils/soundEffects';
import { Pen, Users, Lock, Eye, MoreHorizontal, Search, BookOpen, Bookmark, User, Share2, Check, ThumbsUp } from 'lucide-react';

interface Props {
  user: UserProfile;
  initialBookTitle: string;
  language: Language;
  onClose?: () => void;
}

const MOCK_FRIENDS: Friend[] = [
    { id: 'u2', name: 'Sarah L.', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Sarah', type: 'friend' },
    { id: 'u3', name: 'BookWorm_99', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Worm', type: 'friend' },
    { id: 'c1', name: 'The Librarian', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Lib', type: 'curator' },
    { id: 'c2', name: 'LitCritic', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Critic', type: 'curator' },
];

const MOCK_NOTES: MarginaliaNote[] = [
    { id: 'n1', userId: 'u2', userName: 'Sarah L.', userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Sarah', bookTitle: 'Dune', chapter: 'Chapter 1', text: 'The Gom Jabbar scene gives me chills every time. The test of humanity is such a powerful opening.', date: '2 days ago', visibility: 'friends', reactions: 5 },
    { id: 'n2', userId: 'c1', userName: 'The Librarian', userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Lib', bookTitle: 'Dune', chapter: 'Chapter 1', text: 'Notice how Herbert introduces ecology themes immediately through the description of Caladan versus Arrakis.', date: '1 week ago', visibility: 'curators', reactions: 12 },
    { id: 'n3', userId: 'u3', userName: 'BookWorm_99', userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Worm', bookTitle: 'Dune', chapter: 'Chapter 2', text: 'Baron Harkonnen is terrifyingly intelligent here.', date: 'Yesterday', visibility: 'friends', reactions: 2 },
];

const Marginalia: React.FC<Props> = ({ user, initialBookTitle, language }) => {
  const [bookTitle, setBookTitle] = useState(initialBookTitle);
  const [activeChapter, setActiveChapter] = useState('Chapter 1');
  const [notes, setNotes] = useState<MarginaliaNote[]>(MOCK_NOTES);
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteVisibility, setNewNoteVisibility] = useState<VisibilityScope>('friends');
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  
  const [viewFilter, setViewFilter] = useState<'all' | 'friends' | 'curators'>('all');

  // Robust translation access
  const tRoot = translations[language] || translations['en'];
  const t = tRoot.marginalia || translations['en'].marginalia;

  const chapters = Array.from({ length: 20 }, (_, i) => `Chapter ${i + 1}`);

  const filteredNotes = notes.filter(note => {
      const isSameBook = note.bookTitle.toLowerCase() === bookTitle.toLowerCase();
      const isSameChapter = note.chapter === activeChapter;
      
      if (!isSameBook || !isSameChapter) return false;

      const isMyNote = note.userId === user.id;
      if (isMyNote) return true;

      const friend = MOCK_FRIENDS.find(f => f.id === note.userId);
      if (!friend) return false;

      if (note.visibility === 'private') return false;
      if (note.visibility === 'friends' && friend.type === 'curator') return false;
      
      if (viewFilter === 'friends' && friend.type !== 'friend') return false;
      if (viewFilter === 'curators' && friend.type !== 'curator') return false;

      return true;
  });

  const handlePostNote = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newNoteText.trim()) return;

      const newNote: MarginaliaNote = {
          id: Date.now().toString(),
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar || '',
          bookTitle: bookTitle,
          chapter: activeChapter,
          text: newNoteText,
          date: 'Just now',
          visibility: newNoteVisibility,
          reactions: 0
      };

      setNotes(prev => [newNote, ...prev]);
      setNewNoteText('');
      playSound('click');
  };

  const handleShare = async (note: MarginaliaNote) => {
      const shareText = `"${note.text}"\n— Note on ${note.bookTitle}, ${note.chapter} by ${note.userName}`;
      const shareData = { title: 'Marginalia Note', text: shareText };

      if (navigator.share && navigator.canShare(shareData)) {
          try {
              await navigator.share(shareData);
          } catch (e) {}
      } else {
          try {
              await navigator.clipboard.writeText(shareText);
              setCopiedNoteId(note.id);
              setTimeout(() => setCopiedNoteId(null), 2000);
          } catch (e) {
              console.error("Failed to copy");
          }
      }
  };

  return (
    <div className="bg-[#fdfbf7] dark:bg-slate-950 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-800 h-full flex flex-col overflow-hidden font-serif">
      <div className="p-6 border-b border-gray-200 dark:border-slate-800 bg-[#fdfbf7] dark:bg-slate-900 z-10 shadow-sm">
          <div className="flex flex-col gap-4">
              <div className="flex justify-between items-start">
                  <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <Bookmark className="w-6 h-6 text-amber-600" />
                          {t?.title || "Marginalia"}
                      </h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-sans">{t?.subtitle || "Circle Notes"}</p>
                  </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <div className="relative w-full sm:w-1/2">
                      <BookOpen className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input 
                          value={bookTitle}
                          onChange={(e) => setBookTitle(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:ring-2 focus:ring-amber-500 outline-none font-sans"
                      />
                  </div>
                  <div className="relative w-full sm:w-1/2">
                      <select 
                          value={activeChapter}
                          onChange={(e) => setActiveChapter(e.target.value)}
                          className="w-full pl-4 pr-8 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold appearance-none focus:ring-2 focus:ring-amber-500 outline-none font-sans cursor-pointer"
                      >
                          {chapters.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <div className="absolute right-3 top-3 pointer-events-none">
                          <MoreHorizontal className="w-4 h-4 text-gray-400" />
                      </div>
                  </div>
              </div>
          </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden border-r border-gray-100 dark:border-slate-800 relative">
              <div className="flex items-center gap-1 p-2 bg-gray-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-slate-800 font-sans">
                  <button 
                    onClick={() => setViewFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${viewFilter === 'all' ? 'bg-white dark:bg-slate-800 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                      {t?.everyone || "Everyone"}
                  </button>
                  <button 
                    onClick={() => setViewFilter('friends')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${viewFilter === 'friends' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600' : 'text-gray-500 hover:text-indigo-500'}`}
                  >
                      <Users className="w-3 h-3" /> {t?.friends || "Friends"}
                  </button>
                  <button 
                    onClick={() => setViewFilter('curators')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${viewFilter === 'curators' ? 'bg-white dark:bg-slate-800 shadow-sm text-amber-600' : 'text-gray-500 hover:text-amber-500'}`}
                  >
                      <Pen className="w-3 h-3" /> {t?.curators || "Curators"}
                  </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[url('https://www.transparenttextures.com/patterns/notebook.png')] dark:bg-none">
                  {filteredNotes.length === 0 ? (
                      <div className="text-center py-20 opacity-50 font-sans">
                          <Pen className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                          <p className="text-gray-500 dark:text-gray-400">{t?.noNotes || "No notes yet."}</p>
                      </div>
                  ) : (
                      filteredNotes.map(note => (
                          <div key={note.id} className="relative group">
                              <div className={`absolute -left-3 top-0 bottom-0 w-1 rounded-full ${
                                  note.visibility === 'private' ? 'bg-gray-300' : 
                                  note.userId === user.id ? 'bg-indigo-400' : 
                                  note.visibility === 'curators' ? 'bg-amber-400' : 'bg-green-400'
                              }`}></div>
                              
                              <div className="pl-4 pb-6 border-b border-gray-100 dark:border-slate-800/50 border-dashed last:border-0">
                                  <div className="flex justify-between items-start mb-2">
                                      <div className="flex items-center gap-2">
                                          <img src={note.userAvatar} alt={note.userName} className="w-6 h-6 rounded-full border border-white shadow-sm" />
                                          <span className="text-sm font-bold text-gray-900 dark:text-gray-100 font-sans">{note.userName}</span>
                                          <span className="text-xs text-gray-400 font-sans">• {note.date}</span>
                                      </div>
                                      {note.userId === user.id && (
                                          <div className="text-[10px] px-2 py-0.5 bg-gray-100 dark:bg-slate-800 rounded-full text-gray-500 font-sans flex items-center gap-1">
                                              {note.visibility === 'private' && <Lock className="w-3 h-3" />}
                                              {note.visibility === 'friends' && <Users className="w-3 h-3" />}
                                              {note.visibility === 'curators' && <Pen className="w-3 h-3" />}
                                              {note.visibility}
                                          </div>
                                      )}
                                  </div>
                                  
                                  <p className="text-gray-800 dark:text-gray-300 text-lg leading-relaxed italic marker-font">
                                      "{note.text}"
                                  </p>

                                  <div className="flex items-center gap-4 mt-3 font-sans">
                                      <button className="flex items-center gap-1.5 text-gray-400 hover:text-rose-500 transition-colors text-xs font-bold">
                                          <ThumbsUp className="w-3.5 h-3.5" />
                                          {note.reactions > 0 ? note.reactions : ''}
                                      </button>
                                      <button 
                                        onClick={() => handleShare(note)}
                                        className="flex items-center gap-1.5 text-gray-400 hover:text-indigo-500 transition-colors text-xs font-bold"
                                      >
                                          {copiedNoteId === note.id ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Share2 className="w-3.5 h-3.5" />}
                                          {copiedNoteId === note.id ? 'Copied' : 'Share'}
                                      </button>
                                  </div>
                              </div>
                          </div>
                      ))
                  )}
              </div>

              <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 font-sans">
                  <form onSubmit={handlePostNote}>
                      <textarea
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                          placeholder={t?.writePlaceholder || "What are your thoughts?"}
                          className="w-full p-4 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none h-24 text-sm"
                      />
                      <div className="flex justify-between items-center mt-3">
                          <div className="flex gap-2">
                              <button 
                                type="button" 
                                onClick={() => setNewNoteVisibility('friends')}
                                className={`p-2 rounded-lg transition-colors ${newNoteVisibility === 'friends' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}
                                title={t?.friends || "Friends"}
                              >
                                  <Users className="w-4 h-4" />
                              </button>
                              <button 
                                type="button" 
                                onClick={() => setNewNoteVisibility('curators')}
                                className={`p-2 rounded-lg transition-colors ${newNoteVisibility === 'curators' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}
                                title={t?.curators || "Curators"}
                              >
                                  <Pen className="w-4 h-4" />
                              </button>
                              <button 
                                type="button" 
                                onClick={() => setNewNoteVisibility('private')}
                                className={`p-2 rounded-lg transition-colors ${newNoteVisibility === 'private' ? 'bg-gray-200 text-gray-600 dark:bg-slate-700 dark:text-gray-300' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}
                                title={t?.private || "Private"}
                              >
                                  <Lock className="w-4 h-4" />
                              </button>
                          </div>
                          <button 
                            type="submit"
                            disabled={!newNoteText.trim()}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-full font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-md"
                          >
                              {t?.post || "Post"}
                          </button>
                      </div>
                  </form>
              </div>
          </div>

          <div className="w-full md:w-64 bg-gray-50 dark:bg-slate-950 p-4 hidden md:block overflow-y-auto font-sans">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Circle</h3>
              <div className="space-y-3">
                  {MOCK_FRIENDS.map(friend => (
                      <div key={friend.id} className="flex items-center gap-3 p-2 hover:bg-white dark:hover:bg-slate-900 rounded-xl transition-colors cursor-pointer group">
                          <div className="relative">
                              <img src={friend.avatar} alt={friend.name} className="w-8 h-8 rounded-full bg-white border border-gray-100 dark:border-slate-700" />
                              <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-50 dark:border-slate-950 flex items-center justify-center ${friend.type === 'curator' ? 'bg-amber-400' : 'bg-indigo-400'}`}>
                                  {friend.type === 'curator' && <Pen className="w-1.5 h-1.5 text-white" />}
                              </div>
                          </div>
                          <div>
                              <p className="text-sm font-bold text-gray-700 dark:text-gray-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{friend.name}</p>
                              <p className="text-[10px] text-gray-400 capitalize">{friend.type}</p>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </div>
    </div>
  );
};

export default Marginalia;