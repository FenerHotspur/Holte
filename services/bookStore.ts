// Tiny IndexedDB store for e-books the user adds (kept only on this device).
export type BookFormat = 'epub' | 'pdf' | 'txt';

export interface StoredBook {
  id: string;
  title: string;
  author: string;
  format: BookFormat;
  data: ArrayBuffer;
  addedAt: number;
  lastOpened?: number;
  position?: string;   // EPUB CFI, PDF page number, or TXT scroll offset
  progress?: number;   // 0..100
  source?: string;     // e.g. "Project Gutenberg"
}

const DB_NAME = 'holte_books';
const STORE = 'books';

const openDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const tx = async <T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

export const listBooks = async (): Promise<Omit<StoredBook, 'data'>[]> => {
  const all = await tx<StoredBook[]>('readonly', s => s.getAll());
  return all
    .map(({ data, ...meta }) => meta)
    .sort((a, b) => (b.lastOpened || b.addedAt) - (a.lastOpened || a.addedAt));
};

export const getBook = (id: string) => tx<StoredBook | undefined>('readonly', s => s.get(id));
export const saveBook = (book: StoredBook) => tx('readwrite', s => s.put(book));
export const deleteBook = (id: string) => tx('readwrite', s => s.delete(id));

export const updateBookMeta = async (id: string, patch: Partial<StoredBook>) => {
  const b = await getBook(id);
  if (b) await saveBook({ ...b, ...patch });
};

export const formatFromName = (name: string): BookFormat | null => {
  const ext = name.toLowerCase().split('.').pop();
  if (ext === 'epub') return 'epub';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'txt') return 'txt';
  return null;
};
