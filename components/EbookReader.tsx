import React, { useCallback, useEffect, useRef, useState } from 'react';
import ePub, { Book as EpubBook, Rendition } from 'epubjs';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  BookOpen, Upload, Trash2, ChevronLeft, ChevronRight, ArrowLeft, Search, Download, Loader2,
  Trophy, Map, Newspaper, Feather, Clapperboard, Minus, Plus, Globe2, ExternalLink
} from 'lucide-react';
import { AppView, Language } from '../types';
import {
  StoredBook, BookFormat, listBooks, getBook, saveBook, deleteBook, updateBookMeta, formatFromName
} from '../services/bookStore';
import { playSound } from '../utils/soundEffects';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface Props {
  language: Language;
  onBookOpened: (title: string, author: string) => void;
  onOpenFeature: (view: AppView, title: string) => void;
}

const TXT = {
  en: {
    title: 'Reader', subtitle: 'Your own e-books (EPUB, PDF, TXT) — every book you open is linked to quizzes, the atlas, reviews and characters.',
    add: 'Add e-book', empty: 'No books yet. Add an EPUB, PDF or TXT file, or pick a free classic below.',
    free: 'Free classics (Project Gutenberg)', search: 'Search title or author…', go: 'Search',
    download: 'Add to my books', openOnline: 'Open', failed: 'Could not download directly here. It opened in a new tab — save the EPUB and add it with "Add e-book".',
    back: 'My books', del: 'Delete', confirmDel: 'Delete this book from this device?', unsupported: 'Only EPUB, PDF and TXT files are supported.',
    linked: 'This book in Holte', quiz: 'Quiz', atlas: 'Atlas', reviews: 'Reviews', salon: 'Characters', cinema: 'Films',
    page: 'Page', loading: 'Opening…', noResults: 'No results.',
  },
  tr: {
    title: 'Okuyucu', subtitle: 'Kendi e-kitapların (EPUB, PDF, TXT) — açtığın her kitap sorulara, atlasa, eleştirilere ve karakterlere bağlanır.',
    add: 'E-kitap ekle', empty: 'Henüz kitap yok. EPUB, PDF veya TXT dosyası ekle ya da aşağıdan ücretsiz bir klasik seç.',
    free: 'Ücretsiz klasikler (Project Gutenberg)', search: 'Kitap adı veya yazar ara…', go: 'Ara',
    download: 'Kitaplarıma ekle', openOnline: 'Aç', failed: 'Buradan doğrudan indirilemedi. Yeni sekmede açıldı — EPUB dosyasını kaydedip "E-kitap ekle" ile ekle.',
    back: 'Kitaplarım', del: 'Sil', confirmDel: 'Bu kitap bu cihazdan silinsin mi?', unsupported: 'Sadece EPUB, PDF ve TXT dosyaları destekleniyor.',
    linked: 'Bu kitap Holte\'de', quiz: 'Kültür Level', atlas: 'Atlas', reviews: 'Eleştiriler', salon: 'Karakterler', cinema: 'Filmler',
    page: 'Sayfa', loading: 'Açılıyor…', noResults: 'Sonuç yok.',
  },
  da: {
    title: 'Læser', subtitle: 'Dine egne e-bøger (EPUB, PDF, TXT) — hver bog du åbner kobles til quiz, atlas, anmeldelser og personer.',
    add: 'Tilføj e-bog', empty: 'Ingen bøger endnu. Tilføj en EPUB-, PDF- eller TXT-fil, eller vælg en gratis klassiker nedenfor.',
    free: 'Gratis klassikere (Project Gutenberg)', search: 'Søg titel eller forfatter…', go: 'Søg',
    download: 'Tilføj til mine bøger', openOnline: 'Åbn', failed: 'Kunne ikke hentes direkte her. Den blev åbnet i en ny fane — gem EPUB-filen og tilføj den med "Tilføj e-bog".',
    back: 'Mine bøger', del: 'Slet', confirmDel: 'Slet denne bog fra enheden?', unsupported: 'Kun EPUB, PDF og TXT understøttes.',
    linked: 'Denne bog i Holte', quiz: 'Quiz', atlas: 'Atlas', reviews: 'Anmeldelser', salon: 'Personer', cinema: 'Film',
    page: 'Side', loading: 'Åbner…', noResults: 'Ingen resultater.',
  },
};

type Meta = Omit<StoredBook, 'data'>;

interface GutenbergBook {
  id: number;
  title: string;
  authors: { name: string }[];
  formats: Record<string, string>;
  languages: string[];
}

const cleanAuthor = (name?: string) => {
  if (!name) return '';
  const [last, first] = name.split(',').map(s => s.trim());
  return first ? `${first} ${last}` : last;
};

async function readMetadata(format: BookFormat, data: ArrayBuffer, fileName: string) {
  let title = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
  let author = '';
  try {
    if (format === 'epub') {
      const b = ePub(data.slice(0) as any);
      await b.opened;
      const md = await b.loaded.metadata;
      if (md.title) title = md.title;
      if (md.creator) author = md.creator;
      await b.ready.catch(() => {});
      b.destroy();
    } else if (format === 'pdf') {
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(data.slice(0)) }).promise;
      const md: any = await doc.getMetadata();
      if (md?.info?.Title) title = md.info.Title;
      if (md?.info?.Author) author = md.info.Author;
      doc.destroy();
    } else {
      const head = new TextDecoder().decode(data.slice(0, 4000));
      const t = head.match(/^Title:\s*(.+)$/m); const a = head.match(/^Author:\s*(.+)$/m);
      if (t) title = t[1].trim(); if (a) author = a[1].trim();
    }
  } catch (e) { console.warn('metadata', e); }
  return { title, author };
}

const EbookReader: React.FC<Props> = ({ language, onBookOpened, onOpenFeature }) => {
  const t = TXT[language] || TXT.en;
  const [books, setBooks] = useState<Meta[]>([]);
  const [current, setCurrent] = useState<StoredBook | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Gutenberg
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GutenbergBook[] | null>(null);
  const [searching, setSearching] = useState(false);

  const refresh = useCallback(async () => { setBooks(await listBooks()); }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const addBuffer = async (data: ArrayBuffer, fileName: string, format: BookFormat, source?: string, known?: { title: string; author: string }) => {
    const meta = known || await readMetadata(format, data, fileName);
    const book: StoredBook = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: meta.title, author: meta.author, format, data, addedAt: Date.now(), source,
    };
    await saveBook(book);
    await refresh();
    return book;
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    for (const file of Array.from(files)) {
      const format = formatFromName(file.name);
      if (!format) { setError(t.unsupported); continue; }
      setBusy(file.name);
      try { await addBuffer(await file.arrayBuffer(), file.name, format); }
      catch (e) { console.error(e); setError(String(e)); }
    }
    setBusy(null);
    playSound('complete');
  };

  const open = async (id: string) => {
    const b = await getBook(id);
    if (!b) return;
    await updateBookMeta(id, { lastOpened: Date.now() });
    setCurrent(b);
    playSound('page-turn');
    onBookOpened(b.title, b.author);
  };

  const remove = async (id: string) => {
    if (!window.confirm(t.confirmDel)) return;
    await deleteBook(id);
    refresh();
  };

  const searchGutenberg = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSearching(true); setResults(null);
    try {
      const q = query.trim();
      const url = q ? `https://gutendex.com/books/?search=${encodeURIComponent(q)}` : `https://gutendex.com/books/?languages=${language === 'da' ? 'da' : language === 'tr' ? 'tr,en' : 'en'}`;
      const res = await fetch(url);
      const json = await res.json();
      setResults((json.results || []).slice(0, 16));
    } catch (err) { console.error(err); setResults([]); }
    setSearching(false);
  };
  useEffect(() => { searchGutenberg(); /* show popular classics on first load */ }, []); // eslint-disable-line

  const downloadGutenberg = async (g: GutenbergBook) => {
    const epubUrl = g.formats['application/epub+zip'];
    const txtUrl = Object.entries(g.formats).find(([k]) => k.startsWith('text/plain'))?.[1];
    const url = epubUrl || txtUrl;
    if (!url) return;
    setBusy(g.title); setError(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.arrayBuffer();
      const book = await addBuffer(data, g.title, epubUrl ? 'epub' : 'txt', 'Project Gutenberg', { title: g.title, author: cleanAuthor(g.authors[0]?.name) });
      setBusy(null);
      open(book.id);
    } catch (err) {
      console.warn('Direct download blocked, opening in new tab', err);
      window.open(url, '_blank');
      setError(t.failed);
      setBusy(null);
    }
  };

  if (current) {
    return <ReaderView book={current} t={t} onBack={() => { setCurrent(null); refresh(); }} onOpenFeature={onOpenFeature} />;
  }

  return (
    <div className="h-full overflow-y-auto space-y-8 animate-fadeIn pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold flex items-center gap-3"><BookOpen className="text-indigo-600" /> {t.title}</h2>
          <p className="text-gray-500 mt-1 max-w-2xl">{t.subtitle}</p>
        </div>
        <button onClick={() => fileInput.current?.click()} className="flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700">
          <Upload size={18} /> {t.add}
        </button>
        <input ref={fileInput} type="file" accept=".epub,.pdf,.txt,application/epub+zip,application/pdf,text/plain" multiple hidden onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }} />
      </header>

      {busy && <div className="flex items-center gap-2 text-indigo-600 font-bold"><Loader2 className="animate-spin" size={18} /> {busy}</div>}
      {error && <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-sm">{error}</div>}

      <section>
        {books.length === 0 ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
            className="p-10 border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-3xl text-center text-gray-500"
          >
            {t.empty}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}>
            {books.map(b => (
              <div key={b.id} className="group relative">
                <button onClick={() => open(b.id)} className="w-full aspect-[2/3] rounded-xl p-4 flex flex-col justify-between text-left text-white shadow-md hover:-translate-y-1 transition-transform"
                  style={{ background: `linear-gradient(160deg, hsl(${(b.title.length * 37) % 360} 45% 38%), hsl(${(b.title.length * 37 + 40) % 360} 50% 22%))` }}>
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">{b.format}</span>
                  <span>
                    <span className="block font-serif font-bold leading-tight line-clamp-4">{b.title}</span>
                    {b.author && <span className="block text-xs opacity-80 mt-1 line-clamp-2">{b.author}</span>}
                  </span>
                  <span className="h-1 w-full bg-white/20 rounded"><span className="block h-1 bg-white rounded" style={{ width: `${b.progress || 0}%` }} /></span>
                </button>
                <button onClick={() => remove(b.id)} title={t.del} className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/40 text-white opacity-0 group-hover:opacity-100 focus:opacity-100">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h3 className="text-xl font-serif font-bold flex items-center gap-2"><Globe2 size={20} className="text-indigo-500" /> {t.free}</h3>
        <form onSubmit={searchGutenberg} className="flex gap-2">
          <div className="flex-1 flex items-center gap-2 px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <Search size={16} className="text-gray-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className="flex-1 py-3 bg-transparent outline-none text-sm" />
          </div>
          <button className="px-5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white font-bold text-sm">{t.go}</button>
        </form>
        {searching && <Loader2 className="animate-spin text-indigo-500" />}
        {results && results.length === 0 && !searching && <p className="text-gray-500 text-sm">{t.noResults}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {results?.map(g => (
            <div key={g.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700">
              {g.formats['image/jpeg'] ? <img src={g.formats['image/jpeg']} alt="" className="w-12 h-16 object-cover rounded" loading="lazy" /> : <div className="w-12 h-16 rounded bg-gray-200 dark:bg-slate-700" />}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm line-clamp-2">{g.title}</p>
                <p className="text-xs text-gray-500 truncate">{cleanAuthor(g.authors[0]?.name)} · {g.languages.join(', ').toUpperCase()}</p>
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => downloadGutenberg(g)} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold"><Download size={14} /> {t.download}</button>
                <a href={`https://www.gutenberg.org/ebooks/${g.id}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 px-3 py-1 text-xs text-gray-500">{t.openOnline} <ExternalLink size={12} /></a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

// ---------------- Reader view ----------------

const ReaderView: React.FC<{ book: StoredBook; t: typeof TXT.en; onBack: () => void; onOpenFeature: (v: AppView, title: string) => void }> = ({ book, t, onBack, onOpenFeature }) => {
  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem('holte_reader_font') || 110));
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(true);
  const navRef = useRef<{ next: () => void; prev: () => void }>({ next: () => {}, prev: () => {} });

  useEffect(() => { localStorage.setItem('holte_reader_font', String(fontSize)); }, [fontSize]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') navRef.current.next();
      if (e.key === 'ArrowLeft') navRef.current.prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const features: { view: AppView; label: string; icon: any }[] = [
    { view: AppView.QUIZ, label: t.quiz, icon: Trophy },
    { view: AppView.MAP, label: t.atlas, icon: Map },
    { view: AppView.REVIEWS, label: t.reviews, icon: Newspaper },
    { view: AppView.SALON, label: t.salon, icon: Feather },
    { view: AppView.CINEMA, label: t.cinema, icon: Clapperboard },
  ];

  // Touch swipe
  const touchX = useRef<number | null>(null);

  return (
    <div className="h-full flex flex-col gap-3 animate-fadeIn">
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={onBack} className="flex items-center gap-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-slate-800 font-bold text-sm"><ArrowLeft size={16} /> {t.back}</button>
        <div className="flex-1 min-w-0">
          <p className="font-serif font-bold truncate">{book.title}</p>
          <p className="text-xs text-gray-500 truncate">{book.author}{label ? ` · ${label}` : ''}</p>
        </div>
        {book.format !== 'pdf' && (
          <div className="flex items-center gap-1">
            <button onClick={() => setFontSize(f => Math.max(70, f - 10))} className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800"><Minus size={14} /></button>
            <button onClick={() => setFontSize(f => Math.min(200, f + 10))} className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800"><Plus size={14} /></button>
          </div>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 self-center whitespace-nowrap">{t.linked}:</span>
        {features.map(f => (
          <button key={f.view} onClick={() => onOpenFeature(f.view, book.title)} className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold whitespace-nowrap hover:bg-indigo-50 dark:hover:bg-indigo-900/30">
            <f.icon size={13} /> {f.label}
          </button>
        ))}
      </div>

      <div className="relative flex-1 min-h-0 rounded-2xl bg-[#fdfbf7] dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-inner overflow-hidden"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) (dx < 0 ? navRef.current.next : navRef.current.prev)();
          touchX.current = null;
        }}>
        {loading && <div className="absolute inset-0 flex items-center justify-center gap-2 text-gray-500 z-10"><Loader2 className="animate-spin" /> {t.loading}</div>}
        {book.format === 'epub' && <EpubPane book={book} fontSize={fontSize} navRef={navRef} onLabel={setLabel} onReady={() => setLoading(false)} />}
        {book.format === 'pdf' && <PdfPane book={book} t={t} navRef={navRef} onLabel={setLabel} onReady={() => setLoading(false)} />}
        {book.format === 'txt' && <TxtPane book={book} fontSize={fontSize} navRef={navRef} onLabel={setLabel} onReady={() => setLoading(false)} />}
      </div>

      <div className="flex items-center justify-between">
        <button onClick={() => navRef.current.prev()} className="flex items-center gap-1 px-5 py-3 rounded-xl bg-gray-100 dark:bg-slate-800 font-bold"><ChevronLeft size={18} /></button>
        <button onClick={() => navRef.current.next()} className="flex items-center gap-1 px-5 py-3 rounded-xl bg-indigo-600 text-white font-bold"><ChevronRight size={18} /></button>
      </div>
    </div>
  );
};

type PaneProps = {
  book: StoredBook;
  navRef: React.MutableRefObject<{ next: () => void; prev: () => void }>;
  onLabel: (s: string) => void;
  onReady: () => void;
};

const EpubPane: React.FC<PaneProps & { fontSize: number }> = ({ book, fontSize, navRef, onLabel, onReady }) => {
  const el = useRef<HTMLDivElement>(null);
  const rendition = useRef<Rendition | null>(null);

  useEffect(() => {
    let destroyed = false;
    const eb: EpubBook = ePub(book.data.slice(0) as any);
    let r: Rendition;
    eb.opened.then(() => {
    if (destroyed) return;
    r = eb.renderTo(el.current!, { width: '100%', height: '100%', flow: 'paginated', spread: 'auto', allowScriptedContent: false });
    rendition.current = r;
    const dark = document.documentElement.classList.contains('dark');
    r.themes.default({
      body: { 'font-family': 'Merriweather, Georgia, serif !important', 'line-height': '1.7', color: dark ? '#e2e8f0 !important' : '#1e293b', background: 'transparent' },
      a: { color: dark ? '#a5b4fc' : '#4f46e5' },
    });
    r.themes.fontSize(`${fontSize}%`);
    r.display(book.position || undefined).then(() => { if (!destroyed) onReady(); });
    navRef.current = { next: () => r.next(), prev: () => r.prev() };

    eb.ready.then(() => eb.locations.generate(1200)).catch(() => {});
    r.on('relocated', (loc: any) => {
      const cfi = loc?.start?.cfi;
      let progress: number | undefined;
      try { const p = eb.locations.percentageFromCfi(cfi); if (typeof p === 'number' && !isNaN(p)) progress = Math.round(p * 100); } catch { /* locations not ready */ }
      if (progress !== undefined) onLabel(`${progress}%`);
      if (cfi) updateBookMeta(book.id, { position: cfi, ...(progress !== undefined ? { progress } : {}) });
    });
    r.on('keyup', (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') r.next();
      if (e.key === 'ArrowLeft') r.prev();
    });
    }).catch((err: any) => { console.error('EPUB open failed', err); onReady(); });
    return () => { destroyed = true; try { rendition.current?.destroy(); } catch { /* ignore */ } eb.ready.catch(() => {}).finally(() => { try { eb.destroy(); } catch { /* ignore */ } }); };
  }, [book.id]); // eslint-disable-line

  useEffect(() => { rendition.current?.themes.fontSize(`${fontSize}%`); }, [fontSize]);

  return <div ref={el} className="absolute inset-0 px-4 md:px-10 py-6" />;
};

const PdfPane: React.FC<PaneProps & { t: typeof TXT.en }> = ({ book, t, navRef, onLabel, onReady }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<any>(null);
  const [page, setPage] = useState(() => Number(book.position) || 1);
  const renderTask = useRef<any>(null);

  useEffect(() => {
    let cancelled = false;
    pdfjsLib.getDocument({ data: new Uint8Array(book.data.slice(0)) }).promise.then(d => { if (!cancelled) setDoc(d); });
    return () => { cancelled = true; };
  }, [book.id]);

  useEffect(() => {
    if (!doc) return;
    const p = Math.min(Math.max(1, page), doc.numPages);
    navRef.current = { next: () => setPage(x => Math.min(doc.numPages, x + 1)), prev: () => setPage(x => Math.max(1, x - 1)) };
    onLabel(`${t.page} ${p} / ${doc.numPages}`);
    updateBookMeta(book.id, { position: String(p), progress: Math.round((p / doc.numPages) * 100) });
    doc.getPage(p).then((pg: any) => {
      const box = wrap.current!.getBoundingClientRect();
      const base = pg.getViewport({ scale: 1 });
      const scale = Math.min((box.width - 16) / base.width, (box.height - 16) / base.height) * (window.devicePixelRatio || 1);
      const vp = pg.getViewport({ scale });
      const c = canvas.current!;
      c.width = vp.width; c.height = vp.height;
      c.style.width = `${vp.width / (window.devicePixelRatio || 1)}px`;
      c.style.height = `${vp.height / (window.devicePixelRatio || 1)}px`;
      renderTask.current?.cancel?.();
      renderTask.current = pg.render({ canvasContext: c.getContext('2d'), viewport: vp });
      renderTask.current.promise.then(onReady).catch(() => {});
    });
  }, [doc, page]); // eslint-disable-line

  return (
    <div ref={wrap} className="absolute inset-0 flex items-center justify-center overflow-auto p-2">
      <canvas ref={canvas} className="shadow-lg bg-white" />
    </div>
  );
};

const TxtPane: React.FC<PaneProps & { fontSize: number }> = ({ book, fontSize, navRef, onLabel, onReady }) => {
  const el = useRef<HTMLDivElement>(null);
  const [text] = useState(() => new TextDecoder().decode(book.data));

  useEffect(() => {
    const node = el.current!;
    node.scrollTop = Number(book.position) || 0;
    onReady();
    navRef.current = {
      next: () => node.scrollBy({ top: node.clientHeight * 0.9, behavior: 'smooth' }),
      prev: () => node.scrollBy({ top: -node.clientHeight * 0.9, behavior: 'smooth' }),
    };
    let timer: any;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const progress = Math.round((node.scrollTop / Math.max(1, node.scrollHeight - node.clientHeight)) * 100);
        onLabel(`${progress}%`);
        updateBookMeta(book.id, { position: String(Math.round(node.scrollTop)), progress });
      }, 400);
    };
    node.addEventListener('scroll', onScroll);
    return () => node.removeEventListener('scroll', onScroll);
  }, [book.id]); // eslint-disable-line

  return (
    <div ref={el} className="absolute inset-0 overflow-y-auto px-6 md:px-16 py-8">
      <div className="max-w-2xl mx-auto whitespace-pre-wrap font-serif leading-relaxed" style={{ fontSize: `${fontSize}%` }}>{text}</div>
    </div>
  );
};

export default EbookReader;
