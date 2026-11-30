
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { UserProfile, PhysicalBook, Shelf, Language, BookDetails } from '../types';
import { identifyShelfBooks, getBookDetails } from '../services/geminiService';
import { translations } from '../translations';
import { Camera, Plus, Trash2, Edit2, Check, X, Move, Book, RefreshCw, Loader2, Save, ScanLine, Box, AlertTriangle, Trophy, Newspaper, Clapperboard, Heart, Calendar, Tag, User, Palette, PenTool, SortAsc, Clock } from 'lucide-react';
import { playSound } from '../utils/soundEffects';
import SpotifyPlayer from './SpotifyPlayer';

interface Props {
  user: UserProfile;
  onUpdateShelves: (shelves: Shelf[]) => void;
  language: Language;
  onOpenQuiz?: (book: string) => void;
  onOpenReviews?: (book: string) => void;
  onOpenAdaptations?: (book: string) => void;
  onAddToWishlist?: (book: string) => void;
  onOpenMarginalia?: (book: string) => void;
}

type SortCriteria = 'title' | 'author' | 'newest' | 'oldest';

const ShelfOrganizer: React.FC<Props> = ({ user, onUpdateShelves, language, onOpenQuiz, onOpenReviews, onOpenAdaptations, onAddToWishlist, onOpenMarginalia }) => {
  const [shelves, setShelves] = useState<Shelf[]>(user.shelves || []);
  const [isScanning, setIsScanning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [showAddManual, setShowAddManual] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookAuthor, setNewBookAuthor] = useState('');
  const [activeShelfId, setActiveShelfId] = useState<string>('default');
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>('newest');
  
  const [showCreateShelf, setShowCreateShelf] = useState(false);
  const [newShelfName, setNewShelfName] = useState('');
  const [shelfToDelete, setShelfToDelete] = useState<string | null>(null);

  const [selectedBook, setSelectedBook] = useState<PhysicalBook | null>(null);
  const [bookDetails, setBookDetails] = useState<BookDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const t = translations[language]?.shelf || translations['en'].shelf;

  useEffect(() => {
    if (!shelves || shelves.length === 0) {
        const defaultShelf: Shelf = {
            id: 'default',
            name: t.defaultShelf || "My Library",
            books: []
        };
        const initialShelves = [defaultShelf];
        setShelves(initialShelves);
        onUpdateShelves(initialShelves);
    } else {
        if (!shelves.find(s => s.id === activeShelfId)) {
            setActiveShelfId(shelves[0]?.id || 'default');
        }
    }
  }, []);

  const activeShelf = useMemo(() => {
    return shelves.find(s => s.id === activeShelfId) || shelves[0];
  }, [shelves, activeShelfId]);

  const sortedBooks = useMemo(() => {
    if (!activeShelf || !activeShelf.books) return [];
    const books = [...activeShelf.books];
    
    return books.sort((a, b) => {
        switch (sortCriteria) {
            case 'title':
                return a.title.localeCompare(b.title);
            case 'author':
                return (a.author || '').localeCompare(b.author || '');
            case 'newest':
                return new Date(b.dateAdded || 0).getTime() - new Date(a.dateAdded || 0).getTime();
            case 'oldest':
                return new Date(a.dateAdded || 0).getTime() - new Date(b.dateAdded || 0).getTime();
            default:
                return 0;
        }
    });
  }, [activeShelf, sortCriteria]);

  const startCamera = async () => {
    setScanError(null);
    setIsScanning(true);
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
        }
    } catch (err) {
        console.error("Camera error", err);
        setIsScanning(false);
        setScanError(t.cameraPerm || "Camera access denied. Please check your browser permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  const handleScanCapture = async () => {
      if (!videoRef.current || !canvasRef.current) return;
      
      setIsAnalyzing(true);
      setScanError(null);
      playSound('click');

      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const base64 = canvas.toDataURL('image/jpeg', 0.8);
          
          stopCamera();
          
          try {
              const identifiedBooks = await identifyShelfBooks(base64);
              
              if (Array.isArray(identifiedBooks) && identifiedBooks.length > 0) {
                  const timestampedBooks = identifiedBooks.map(b => ({
                      ...b,
                      dateAdded: new Date().toISOString()
                  }));
                  addBooksToShelf(activeShelfId, timestampedBooks);
                  playSound('complete');
              } else {
                  setScanError("No books identified. Ensure the spines are clearly visible and well-lit, then try again.");
              }
          } catch (error) {
              setScanError("An error occurred while analyzing the image. Please try again.");
          }
      }
      setIsAnalyzing(false);
  };

  const addBooksToShelf = (shelfId: string, newBooks: PhysicalBook[]) => {
      const updatedShelves = shelves.map(shelf => {
          if (shelf.id === shelfId) {
              return { ...shelf, books: [...(shelf.books || []), ...newBooks] };
          }
          return shelf;
      });
      setShelves(updatedShelves);
      onUpdateShelves(updatedShelves);
  };

  const handleManualAdd = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newBookTitle) return;

      const book: PhysicalBook = {
          id: Date.now().toString(),
          title: newBookTitle,
          author: newBookAuthor || 'Unknown',
          spineColor: getRandomColor(),
          height: 85 + Math.random() * 15,
          dateAdded: new Date().toISOString()
      };

      addBooksToShelf(activeShelfId, [book]);
      setNewBookTitle('');
      setNewBookAuthor('');
      setShowAddManual(false);
      playSound('click');
  };

  const handleCreateShelf = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newShelfName.trim()) return;

      const newShelf: Shelf = {
          id: Date.now().toString(),
          name: newShelfName.trim(),
          books: []
      };
      const updated = [...shelves, newShelf];
      setShelves(updated);
      onUpdateShelves(updated);
      setActiveShelfId(newShelf.id);
      setNewShelfName('');
      setShowCreateShelf(false);
      playSound('complete');
  };

  const confirmDeleteShelf = () => {
      if (!shelfToDelete) return;
      const updated = shelves.filter(s => s.id !== shelfToDelete);
      setShelves(updated);
      onUpdateShelves(updated);
      if (activeShelfId === shelfToDelete) {
          setActiveShelfId(updated[0]?.id || 'default');
      }
      setShelfToDelete(null);
      playSound('click');
  };

  const deleteBook = (bookId: string) => {
      const updatedShelves = shelves.map(shelf => ({
          ...shelf,
          books: shelf.books.filter(b => b.id !== bookId)
      }));
      setShelves(updatedShelves);
      onUpdateShelves(updatedShelves);
      setSelectedBook(null);
      playSound('click');
  };

  const moveBook = (bookId: string, targetShelfId: string) => {
      let bookToMove: PhysicalBook | undefined;
      
      const tempShelves = shelves.map(s => {
          const found = s.books.find(b => b.id === bookId);
          if (found) {
              bookToMove = found;
              return { ...s, books: s.books.filter(b => b.id !== bookId) };
          }
          return s;
      });

      if (bookToMove) {
          const finalShelves = tempShelves.map(s => {
              if (s.id === targetShelfId) {
                  return { ...s, books: [...s.books, bookToMove!] };
              }
              return s;
          });
          setShelves(finalShelves);
          onUpdateShelves(finalShelves);
          setSelectedBook(null);
          playSound('page-turn');
      }
  };

  const highlightFirstBook = () => {
      const currentShelf = shelves.find(s => s.id === activeShelfId);
      if (currentShelf && currentShelf.books.length > 0) {
          const updatedShelves = shelves.map(s => {
              if (s.id === activeShelfId) {
                  const newBooks = [...s.books];
                  if (newBooks[0]) {
                      newBooks[0] = { ...newBooks[0], spineColor: '#3B82F6' };
                  }
                  return { ...s, books: newBooks };
              }
              return s;
          });
          setShelves(updatedShelves);
          onUpdateShelves(updatedShelves);
          playSound('correct');
      }
  };

  const getRandomColor = () => {
      const colors = ['#8B4513', '#556B2F', '#800000', '#2F4F4F', '#483D8B', '#A0522D', '#D2691E'];
      return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleBookClick = async (book: PhysicalBook) => {
      if (!book) return;
      setSelectedBook(book);
      setLoadingDetails(true);
      setBookDetails(null);
      
      try {
          const data = await getBookDetails(book.title, language);
          setBookDetails(data);
      } catch (e) {
          console.error(e);
      } finally {
          setLoadingDetails(false);
      }
      playSound('click');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 h-full flex flex-col overflow-hidden relative">
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 z-10">
            <div>
                <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{t.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
                {activeShelf && activeShelf.books && activeShelf.books.length > 0 && (
                    <div className="flex bg-gray-50 dark:bg-slate-800 p-1 rounded-xl border border-gray-100 dark:border-slate-700 mr-2">
                        <button
                            onClick={() => setSortCriteria('newest')}
                            className={`p-1.5 rounded-lg transition-all ${sortCriteria === 'newest' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                            title="Sort by Newest"
                        >
                            <Clock className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setSortCriteria('title')}
                            className={`p-1.5 rounded-lg transition-all ${sortCriteria === 'title' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                            title="Sort by Title"
                        >
                            <SortAsc className="w-4 h-4" />
                        </button>
                    </div>
                )}
                <div className="flex gap-2">
                    {activeShelf && activeShelf.books && activeShelf.books.length > 0 && (
                        <button
                            onClick={highlightFirstBook}
                            className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-full transition-colors"
                            title="Highlight First Book (Indigo)"
                        >
                            <Palette className="w-5 h-5" />
                        </button>
                    )}
                    {activeShelfId !== 'default' && (
                        <button 
                            onClick={() => setShelfToDelete(activeShelfId)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                            title={t.delete}
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    )}
                    <button 
                        onClick={() => setShowAddManual(true)}
                        className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                        title={t.addBtn}
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={startCamera}
                        className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors shadow-md"
                        title={t.scanBtn}
                    >
                        <Camera className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>

        <div className="flex overflow-x-auto p-4 gap-2 bg-gray-50 dark:bg-slate-950/50 border-b border-gray-100 dark:border-slate-800 no-scrollbar">
            {shelves.filter(s => !!s).map(shelf => (
                <button
                    key={shelf.id}
                    onClick={() => setActiveShelfId(shelf.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all border ${
                        activeShelfId === shelf.id 
                        ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900 shadow-sm' 
                        : 'text-gray-500 border-transparent hover:bg-white dark:hover:bg-slate-800'
                    }`}
                >
                    {shelf.name} <span className="ml-1 opacity-60 text-xs">({shelf.books?.length || 0})</span>
                </button>
            ))}
            <button 
                onClick={() => setShowCreateShelf(true)}
                className="px-3 py-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-800 transition-colors border border-transparent border-dashed hover:border-indigo-200"
                title={t.createShelf}
            >
                <Plus className="w-4 h-4" />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-[#f5f2eb] dark:bg-[#1a1d24] relative">
             <div className="min-h-full space-y-12 pb-12">
                 <div className="relative">
                     <div className="border-b-[16px] border-[#8d6e63] dark:border-[#3e2723] shadow-lg flex items-end px-4 h-64 gap-1 relative overflow-x-auto no-scrollbar">
                        {sortedBooks.filter(b => !!b && !!b.title).map((book) => (
                            <div 
                                key={book.id}
                                className="relative group cursor-pointer transition-transform hover:-translate-y-2 hover:scale-105 origin-bottom flex-shrink-0"
                                style={{ 
                                    height: `${book.height || 90}%`, 
                                    width: '36px', 
                                    backgroundColor: book.spineColor || '#5d4037',
                                    borderRadius: '2px 4px 4px 2px',
                                    boxShadow: 'inset 2px 0 5px rgba(0,0,0,0.2), 1px 1px 3px rgba(0,0,0,0.3)'
                                }}
                                onClick={() => handleBookClick(book)}
                            >
                                <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                                     <span className="text-[8px] font-bold text-white/80 rotate-90 whitespace-nowrap truncate w-32 text-center select-none">
                                        {book.title.substring(0, 20)}
                                     </span>
                                </div>
                            </div>
                        ))}
                        {(!activeShelf?.books || activeShelf.books.length === 0) && (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-400/50 font-serif italic text-xl">
                                {t.empty}
                            </div>
                        )}
                     </div>
                     <div className="h-4 bg-gradient-to-b from-black/10 to-transparent"></div>
                 </div>
             </div>
        </div>

        {(isScanning || isAnalyzing) && (
            <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center">
                {isAnalyzing ? (
                    <div className="text-white flex flex-col items-center">
                        <ScanLine className="w-16 h-16 text-indigo-500 animate-pulse mb-4" />
                        <p className="text-xl font-bold animate-pulse">{t.scanning}</p>
                    </div>
                ) : (
                    <>
                        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover opacity-80" />
                        <div className="relative z-10 w-full h-full flex flex-col items-center justify-between py-12">
                            <div className="bg-black/50 px-6 py-2 rounded-full text-white font-bold backdrop-blur-md">
                                Align bookshelf in view
                            </div>
                            <div className="w-full max-w-sm aspect-video border-2 border-white/50 rounded-lg relative">
                                <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-white"></div>
                                <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-white"></div>
                                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-white"></div>
                                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-white"></div>
                            </div>
                            <div className="flex gap-6">
                                <button onClick={stopCamera} className="p-4 bg-white/20 backdrop-blur rounded-full text-white hover:bg-white/30">
                                    <X className="w-6 h-6" />
                                </button>
                                <button onClick={handleScanCapture} className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 shadow-xl flex items-center justify-center">
                                    <div className="w-16 h-16 bg-indigo-600 rounded-full border-2 border-white"></div>
                                </button>
                            </div>
                        </div>
                    </>
                )}
                <canvas ref={canvasRef} className="hidden" />
            </div>
        )}

        {scanError && (
            <div className="absolute inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-popIn text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-8 h-8 text-red-500" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Scanning Issue</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                        {scanError}
                    </p>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setScanError(null)} 
                            className="flex-1 py-3 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={() => { setScanError(null); startCamera(); }} 
                            className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        )}

        {selectedBook && (
            <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
                <div className="bg-white dark:bg-slate-900 w-full max-w-lg sm:rounded-2xl rounded-t-3xl shadow-2xl animate-slideUp overflow-hidden max-h-[90vh] flex flex-col">
                    <div className="relative h-40 bg-indigo-50 dark:bg-slate-800 shrink-0">
                        <button 
                            onClick={() => setSelectedBook(null)} 
                            className="absolute top-4 right-4 p-2 bg-black/10 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 rounded-full text-gray-800 dark:text-white transition-colors z-20"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <div className="absolute -bottom-12 left-8 w-24 h-36 shadow-2xl z-20 rounded-lg overflow-hidden border-4 border-white dark:border-slate-800 bg-gray-200">
                             <img 
                                src={`https://covers.openlibrary.org/b/title/${encodeURIComponent(selectedBook.title || '')}-L.jpg?default=false`}
                                alt={selectedBook.title}
                                className="w-full h-full object-cover"
                                onError={(e) => e.currentTarget.src = 'https://placehold.co/100x150?text=No+Cover'}
                            />
                        </div>
                        <img 
                            src={`https://covers.openlibrary.org/b/title/${encodeURIComponent(selectedBook.title || '')}-L.jpg?default=false`}
                            className="w-full h-full object-cover opacity-20 blur-xl"
                            alt=""
                        />
                    </div>

                    <div className="pt-14 px-8 pb-6 flex-1 overflow-y-auto">
                        <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white leading-tight mb-1">
                            {selectedBook.title}
                        </h2>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-medium mb-4">
                            <User className="w-4 h-4" />
                            {bookDetails?.author || selectedBook.author}
                        </div>

                        {loadingDetails ? (
                            <div className="space-y-3 py-4 animate-pulse">
                                <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-full"></div>
                                <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-3/4"></div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex flex-wrap gap-2">
                                    {bookDetails?.genre && (
                                        <span className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-xs font-bold text-indigo-700 dark:text-indigo-300 rounded-full">
                                            <Tag className="w-3 h-3" /> {bookDetails.genre}
                                        </span>
                                    )}
                                    {bookDetails?.publishedYear && (
                                        <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-xs font-bold text-amber-700 dark:text-amber-300 rounded-full">
                                            <Calendar className="w-3 h-3" /> {bookDetails.publishedYear}
                                        </span>
                                    )}
                                </div>
                                
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Synopsis</h4>
                                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                        {bookDetails?.summary || "No summary available."}
                                    </p>
                                </div>

                                {/* Integrated Spotify Theme Player */}
                                {bookDetails?.spotifySearchQuery && (
                                    <SpotifyPlayer query={bookDetails.spotifySearchQuery} />
                                )}

                                <div className="grid grid-cols-2 gap-3">
                                    {onOpenQuiz && (
                                        <button onClick={() => onOpenQuiz(selectedBook.title)} className="flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md">
                                            <Trophy className="w-4 h-4" /> Quiz
                                        </button>
                                    )}
                                    {onOpenReviews && (
                                        <button onClick={() => onOpenReviews(selectedBook.title)} className="flex items-center justify-center gap-2 py-3 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-white rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
                                            <Newspaper className="w-4 h-4" /> Reviews
                                        </button>
                                    )}
                                    {onOpenAdaptations && (
                                        <button onClick={() => onOpenAdaptations(selectedBook.title)} className="flex items-center justify-center gap-2 py-3 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-white rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
                                            <Clapperboard className="w-4 h-4" /> Cinema
                                        </button>
                                    )}
                                    {onAddToWishlist && (
                                        <button onClick={() => onAddToWishlist(selectedBook.title)} className="flex items-center justify-center gap-2 py-3 bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400 rounded-xl font-bold hover:bg-pink-100 dark:hover:bg-pink-900/30 transition-colors">
                                            <Heart className="w-4 h-4" /> Wishlist
                                        </button>
                                    )}
                                    {onOpenMarginalia && (
                                        <button onClick={() => onOpenMarginalia(selectedBook.title)} className="col-span-2 flex items-center justify-center gap-2 py-3 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-xl font-bold hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors border border-amber-100 dark:border-amber-900/50">
                                            <PenTool className="w-4 h-4" /> Marginalia Notes
                                        </button>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Manage Book</h4>
                                    <div className="flex gap-3">
                                        <div className="relative flex-1">
                                            <select 
                                                className="w-full appearance-none bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                                onChange={(e) => moveBook(selectedBook.id, e.target.value)}
                                                value={activeShelfId}
                                            >
                                                {shelves.filter(s => !!s).map(s => (
                                                    <option key={s.id} value={s.id}>{s.name}</option>
                                                ))}
                                            </select>
                                            <Move className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                                        </div>
                                        <button 
                                            onClick={() => deleteBook(selectedBook.id)}
                                            className="px-4 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}

        {showCreateShelf && (
            <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-popIn">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{t.createShelf}</h3>
                        <button onClick={() => setShowCreateShelf(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><X className="w-5 h-5" /></button>
                    </div>
                    <form onSubmit={handleCreateShelf}>
                        <input 
                            className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 mb-4 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-800 dark:text-white"
                            value={newShelfName}
                            onChange={e => setNewShelfName(e.target.value)}
                            placeholder="Shelf Name (e.g. Favorites)"
                            autoFocus
                        />
                        <button type="submit" disabled={!newShelfName.trim()} className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 disabled:opacity-50">
                            {t.save}
                        </button>
                    </form>
                </div>
            </div>
        )}

        {shelfToDelete && (
            <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-popIn text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-8 h-8 text-red-500" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{t.delete}?</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        Are you sure you want to delete this shelf? Books inside will be removed.
                    </p>
                    <div className="flex gap-3">
                        <button onClick={() => setShelfToDelete(null)} className="flex-1 py-3 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
                            {t.cancel}
                        </button>
                        <button onClick={confirmDeleteShelf} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors shadow-md">
                            {t.delete}
                        </button>
                    </div>
                </div>
            </div>
        )}

        {showAddManual && (
            <div className="absolute inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-popIn">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{t.manualTitle}</h3>
                    <form onSubmit={handleManualAdd} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">{t.enterTitle}</label>
                            <input 
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 mt-1 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-800 dark:text-white"
                                value={newBookTitle}
                                onChange={e => setNewBookTitle(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">{t.enterAuthor}</label>
                            <input 
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 mt-1 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-800 dark:text-white"
                                value={newBookAuthor}
                                onChange={e => setNewBookAuthor(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={() => setShowAddManual(false)} className="flex-1 py-3 text-gray-500 font-bold hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl">{t.cancel}</button>
                            <button type="submit" disabled={!newBookTitle} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 disabled:opacity-50">{t.add}</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
};

export default ShelfOrganizer;
