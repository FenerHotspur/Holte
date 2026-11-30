// Holte: free, key-less AI through the Pollinations "Classic" API (https://pollinations.ai).
// It mimics the small part of the @google/genai interface the app uses
// (ai.models.generateContent and ai.chats.create) so the rest of the code stays the same.
//
// Anonymous limits are per device/IP: about one text request every ~30 s and one image
// every ~45 s. Requests are therefore queued one at a time, retried after the server's
// Retry-After, and identical requests are cached on the device.

const TEXT_URL = 'https://text.pollinations.ai/openai';
const IMAGE_URL = 'https://image.pollinations.ai/prompt/';
const CACHE_PREFIX = 'holte_ai_cache_v1:';
export const AI_BUSY_EVENT = 'holte:ai-busy';

type Part = { text?: string; inlineData?: { mimeType: string; data: string } };
type Contents = string | { parts: Part[] } | { role?: string; parts: Part[] }[];

export interface AiResponse {
  text: string;
  candidates: { content: { parts: Part[] }; groundingMetadata?: { groundingChunks?: any[] } }[];
}

// ---------- queue ----------
let chain: Promise<unknown> = Promise.resolve();
let pending = 0;
const enqueue = <T>(job: () => Promise<T>): Promise<T> => {
  pending++;
  window.dispatchEvent(new CustomEvent(AI_BUSY_EVENT, { detail: pending }));
  const run = chain.then(job, job);
  chain = run.catch(() => {});
  return run.finally(() => {
    pending--;
    window.dispatchEvent(new CustomEvent(AI_BUSY_EVENT, { detail: pending }));
  });
};

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

const fetchWithRetry = async (url: string, init: RequestInit, tries = 4): Promise<Response> => {
  let lastErr: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 90_000);
      const res = await fetch(url, { ...init, signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) return res;
      if ([402, 429, 500, 502, 503, 504].includes(res.status)) {
        const ra = Number(res.headers.get('Retry-After'));
        await sleep((ra > 0 ? ra : 15 + i * 15) * 1000);
        continue;
      }
      throw new Error(`AI HTTP ${res.status}`);
    } catch (e) {
      lastErr = e;
      await sleep(4000 * (i + 1));
    }
  }
  throw lastErr ?? new Error('AI unavailable');
};

// ---------- helpers ----------
const hash = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
const cacheGet = (k: string) => { try { return localStorage.getItem(CACHE_PREFIX + k); } catch { return null; } };
const cacheSet = (k: string, v: string) => {
  try { localStorage.setItem(CACHE_PREFIX + k, v); }
  catch { // storage full: drop old AI cache entries
    try { Object.keys(localStorage).filter(x => x.startsWith(CACHE_PREFIX)).slice(0, 50).forEach(x => localStorage.removeItem(x)); } catch { /* ignore */ }
  }
};

const toParts = (contents: Contents): Part[] => {
  if (typeof contents === 'string') return [{ text: contents }];
  if (Array.isArray(contents)) return contents.flatMap(c => c.parts);
  return contents.parts;
};

const toOpenAiContent = (parts: Part[]) => {
  const hasImage = parts.some(p => p.inlineData);
  if (!hasImage) return parts.map(p => p.text || '').join('\n');
  return parts.map(p => p.inlineData
    ? { type: 'image_url', image_url: { url: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}` } }
    : { type: 'text', text: p.text || '' });
};

const extractJson = (text: string) => {
  const t = text.replace(/```[\w]*\n?/g, '').replace(/```/g, '').trim();
  const starts = [t.indexOf('{'), t.indexOf('[')].filter(i => i >= 0);
  if (!starts.length) return t;
  const start = Math.min(...starts);
  const end = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  return end > start ? t.slice(start, end + 1) : t.slice(start);
};

const wrap = (text: string, parts?: Part[]): AiResponse => ({
  text,
  candidates: [{ content: { parts: parts || [{ text }] }, groundingMetadata: { groundingChunks: [] } }],
});

const blobToBase64 = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = reject;
  r.readAsDataURL(blob);
});

// ---------- core calls ----------
const chatCompletion = async (messages: any[], json: boolean): Promise<string> => {
  const body = JSON.stringify({ model: 'openai', messages, ...(json ? { response_format: { type: 'json_object' }, jsonMode: true } : {}) });
  const res = await fetchWithRetry(TEXT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  const raw = await res.text();
  try {
    const data = JSON.parse(raw);
    return data?.choices?.[0]?.message?.content ?? (typeof data === 'string' ? data : raw);
  } catch { return raw; }
};

const generateImage = async (prompt: string): Promise<AiResponse> => {
  const url = `${IMAGE_URL}${encodeURIComponent(prompt.slice(0, 600))}?width=512&height=512&nologo=true&seed=${Math.floor(Math.random() * 1e6)}`;
  const res = await fetchWithRetry(url, {});
  const blob = await res.blob();
  const data = await blobToBase64(blob);
  return wrap('', [{ inlineData: { mimeType: blob.type || 'image/jpeg', data } }]);
};

interface GenerateArgs {
  model?: string;
  contents: Contents;
  config?: { systemInstruction?: string; responseMimeType?: string; responseSchema?: unknown; tools?: unknown[]; [k: string]: unknown };
}

const generateContent = async ({ model = '', contents, config = {} }: GenerateArgs): Promise<AiResponse> => {
  const parts = toParts(contents);
  if (model.includes('image')) {
    const prompt = parts.map(p => p.text || '').join(' ');
    return enqueue(() => generateImage(prompt));
  }

  const wantsJson = config.responseMimeType === 'application/json' || !!config.responseSchema;
  let system = config.systemInstruction || 'You are a knowledgeable, accurate literary assistant inside the reading app Holte.';
  if (config.tools?.length) system += '\nYou cannot browse the web: answer from your own knowledge, and only include items you are confident are real.';
  if (wantsJson) {
    system += '\nReply with ONLY valid JSON, no prose and no markdown fences.';
    if (config.responseSchema) system += `\nThe JSON must follow this schema (Gemini-style types): ${JSON.stringify(config.responseSchema)}`;
  }
  const messages = [{ role: 'system', content: system }, { role: 'user', content: toOpenAiContent(parts) }];

  // Cache text-only, deterministic-looking requests (book details, quizzes, maps…)
  const cacheable = !parts.some(p => p.inlineData);
  const key = cacheable ? hash(JSON.stringify(messages)) : '';
  if (cacheable) {
    const hit = cacheGet(key);
    if (hit) return wrap(hit);
  }

  const text = await enqueue(() => chatCompletion(messages, wantsJson));
  const out = wantsJson ? extractJson(text) : text;
  if (cacheable && out) cacheSet(key, out);
  return wrap(out);
};

const createChat = ({ config = {} }: { model?: string; config?: { systemInstruction?: string } }) => {
  const history: any[] = [];
  if (config.systemInstruction) history.push({ role: 'system', content: config.systemInstruction });
  return {
    sendMessage: async ({ message }: { message: string }): Promise<AiResponse> => {
      history.push({ role: 'user', content: message });
      const text = await enqueue(() => chatCompletion(history.slice(-21), false));
      history.push({ role: 'assistant', content: text });
      return wrap(text);
    },
  };
};

const client = { models: { generateContent }, chats: { create: createChat } };

export const getAI = () => client;
export const hasApiKey = () => true;
export const NEED_KEY_EVENT = 'holte:need-key'; // never fired: Holte needs no key
