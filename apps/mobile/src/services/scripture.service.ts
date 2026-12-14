import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants/api';

const HADITH_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';
const ALQURAN_CLOUD_BASE = 'https://api.alquran.cloud/v1';
const ADHKAR_CDN_BASE = 'https://cdn.jsdelivr.net/gh/YousefAsalya/Islamic-Pro-azkar-API@main/data';
const ADHKAR_RAW_BASE = 'https://raw.githubusercontent.com/YousefAsalya/Islamic-Pro-azkar-API/main/data';

const CACHE_KEYS = {
  QURAN_CHAPTERS: 'mizan:scripture:quran:chapters:v2',
  QURAN_SURAH_PREFIX: 'mizan:scripture:quran:surah:v1:',
  HADITH_SECTION_PREFIX: 'mizan:scripture:hadith:section:v1:',
  ADHKAR_ALL: 'mizan:scripture:adhkar:all:v1',
};

function normalizeArabicDisplay(text: string): string {
  return (text || '')
    .replace(/\u0627\u0653/g, '\u0622') // Alif + combining maddah -> composed Alif Maddah (آ)
    .replace(/\u06e1/g, '\u0652')       // Uthmani small head of khah -> standard sukun (ْ)
    .replace(/\u0671/g, '\u0627');      // Alif wasla -> standard Alif (ا)
}

export interface QuranChapter {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName: string;
  versesCount: number;
  revelationPlace: string;
}

export interface QuranVerse {
  id: number;
  verseNumber: number;
  verseKey: string;
  arabic: string;
  translation: string;
  translator: string;
}

export interface HadithBookMeta {
  id: string;
  name: string;
  arabicName: string;
  shortLabel: string;
  defaultSection: number;
}

export interface HadithEntry {
  hadithNumber: number;
  arabicNumber?: number;
  arabic: string;
  english: string;
  grades: Array<{ name: string; grade: string }>;
  reference?: { book?: number; hadith?: number };
}

export interface HadithSectionPayload {
  book: string;
  bookName: string;
  section: number;
  sectionTitle: string;
  sections: Array<{ number: number; title: string }>;
  hadiths: HadithEntry[];
}

export interface AdhkarEntry {
  id: string;
  categoryId: number;
  categoryTitle: string;
  categoryArabic: string;
  arabic: string;
  english: string;
  targetCount: number;
}

export interface AdhkarCategory {
  id: number;
  title: string;
  arabicTitle: string;
  entries: AdhkarEntry[];
}

export const HADITH_BOOKS: HadithBookMeta[] = [
  { id: 'bukhari', name: 'Sahih al-Bukhari', arabicName: 'صحيح البخاري', shortLabel: 'Bukhari', defaultSection: 24 },
  { id: 'muslim', name: 'Sahih Muslim', arabicName: 'صحيح مسلم', shortLabel: 'Muslim', defaultSection: 12 },
  { id: 'abudawud', name: 'Sunan Abi Dawud', arabicName: 'سنن أبي داود', shortLabel: 'Abu Dawud', defaultSection: 9 },
  { id: 'tirmidhi', name: 'Jami at-Tirmidhi', arabicName: 'جامع الترمذي', shortLabel: 'Tirmidhi', defaultSection: 7 },
  { id: 'nasai', name: "Sunan an-Nasa'i", arabicName: 'سنن النسائي', shortLabel: "Nasa'i", defaultSection: 23 },
  { id: 'ibnmajah', name: 'Sunan Ibn Majah', arabicName: 'سنن ابن ماجه', shortLabel: 'Ibn Majah', defaultSection: 8 },
  { id: 'malik', name: 'Muwatta Malik', arabicName: 'موطأ مالك', shortLabel: 'Malik', defaultSection: 17 },
  { id: 'nawawi', name: '40 Hadith Nawawi', arabicName: 'الأربعون النووية', shortLabel: '40 Nawawi', defaultSection: 1 },
  { id: 'qudsi', name: '40 Hadith Qudsi', arabicName: 'الأحاديث القدسية', shortLabel: 'Qudsi', defaultSection: 1 },
];

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function readCache<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function writeCache<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Non-fatal storage error
  }
}

/**
 * Fetches from fawazahmed0/hadith-api@1 trying .min.json first,
 * falling back cleanly to .json if .min.json fails (and vice versa).
 */
export async function fetchHadithJsonWithFallback<T>(endpoint: string): Promise<T> {
  const clean = endpoint.replace(/^\/+/, '').replace(/(\.min)?\.json$/i, '');
  const candidates = [
    `${HADITH_CDN_BASE}/${clean}.min.json`,
    `${HADITH_CDN_BASE}/${clean}.json`,
  ];

  let lastError: unknown = null;
  for (const url of candidates) {
    try {
      const res = await fetchWithTimeout(url, 8000);
      if (res.ok) {
        return (await res.json()) as T;
      }
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Unable to reach Hadith CDN');
}

function isLocalBackendUrl(url: string): boolean {
  return /localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+/i.test(url);
}

function hasConfiguredBackend(): boolean {
  return Boolean(process.env.EXPO_PUBLIC_API_URL && !isLocalBackendUrl(process.env.EXPO_PUBLIC_API_URL));
}

export const scriptureService = {
  async getQuranChapters(): Promise<QuranChapter[]> {
    const cached = await readCache<QuranChapter[]>(CACHE_KEYS.QURAN_CHAPTERS);
    if (cached && cached.length === 114) {
      return cached;
    }

    // 1. Try MIZAN backend proxy (Quran Foundation Production v4) when configured
    if (hasConfiguredBackend() || process.env.EXPO_PUBLIC_API_URL) {
      try {
        const timeout = isLocalBackendUrl(API_URL) ? 900 : 5000;
        const res = await fetchWithTimeout(`${API_URL}/scripture/quran/chapters`, timeout);
        if (res.ok) {
          const json = await res.json();
          const chapters: QuranChapter[] = json?.data?.chapters || [];
          if (chapters.length === 114) {
            await writeCache(CACHE_KEYS.QURAN_CHAPTERS, chapters);
            return chapters;
          }
        }
      } catch {
        // Fall through to public Al Quran Cloud CDN
      }
    }

    // 2. Fallback to zero-auth Al Quran Cloud API (all 114 Surahs)
    try {
      const res = await fetchWithTimeout(`${ALQURAN_CLOUD_BASE}/surah`, 9000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const chapters: QuranChapter[] = (json?.data || []).map((s: any) => ({
        id: s.number,
        nameSimple: s.englishName,
        nameArabic: normalizeArabicDisplay(s.name),
        translatedName: s.englishNameTranslation,
        versesCount: s.numberOfAyahs,
        revelationPlace: (s.revelationType || '').toLowerCase(),
      }));
      if (chapters.length > 0) {
        await writeCache(CACHE_KEYS.QURAN_CHAPTERS, chapters);
      }
      return chapters;
    } catch (err) {
      if (cached) return cached;
      throw err;
    }
  },

  async getSurahVerses(chapterNumber: number): Promise<QuranVerse[]> {
    const cacheKey = `${CACHE_KEYS.QURAN_SURAH_PREFIX}${chapterNumber}`;
    const cached = await readCache<QuranVerse[]>(cacheKey);
    if (cached && cached.length > 0) {
      return cached;
    }

    // 1. Try MIZAN backend proxy (Quran Foundation Production v4) when configured
    if (hasConfiguredBackend() || process.env.EXPO_PUBLIC_API_URL) {
      try {
        const timeout = isLocalBackendUrl(API_URL) ? 900 : 5000;
        const firstRes = await fetchWithTimeout(
          `${API_URL}/scripture/quran/chapters/${chapterNumber}/verses?page=1&perPage=50`,
          timeout
        );
        if (firstRes.ok) {
          const firstJson = await firstRes.json();
          const all: QuranVerse[] = [...(firstJson?.data?.verses || [])];
          const totalPages = Math.min(6, Number(firstJson?.data?.pagination?.totalPages || 1));
          for (let p = 2; p <= totalPages; p++) {
            const nextRes = await fetchWithTimeout(
              `${API_URL}/scripture/quran/chapters/${chapterNumber}/verses?page=${p}&perPage=50`,
              timeout
            );
            if (nextRes.ok) {
              const nextJson = await nextRes.json();
              all.push(...(nextJson?.data?.verses || []));
            }
          }
          if (all.length > 0) {
            await writeCache(cacheKey, all);
            return all;
          }
        }
      } catch {
        // Fall through to Al Quran Cloud
      }
    }

    // 2. Fallback to Al Quran Cloud (Uthmani Arabic + Sahih International English)
    const res = await fetchWithTimeout(
      `${ALQURAN_CLOUD_BASE}/surah/${chapterNumber}/editions/quran-uthmani,en.sahih`,
      10000
    );
    if (!res.ok) {
      throw new Error(`Unable to load Surah ${chapterNumber}`);
    }
    const json = await res.json();
    const arabicEd = json?.data?.[0];
    const englishEd = json?.data?.[1];
    const arabicAyahs: any[] = arabicEd?.ayahs || [];
    const englishAyahs: any[] = englishEd?.ayahs || [];

    const verses: QuranVerse[] = arabicAyahs.map((a, idx) => {
      const en = englishAyahs[idx];
      return {
        id: a.number || idx + 1,
        verseNumber: a.numberInSurah || idx + 1,
        verseKey: `${chapterNumber}:${a.numberInSurah || idx + 1}`,
        arabic: (a.text || '').replace(/^\uFEFF/, ''),
        translation: (en?.text || '').trim(),
        translator: englishEd?.edition?.englishName || 'Saheeh International',
      };
    });

    if (verses.length > 0) {
      await writeCache(cacheKey, verses);
    }
    return verses;
  },

  async getHadithSection(book: string, section: number): Promise<HadithSectionPayload> {
    const cleanBook = book.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
    const cacheKey = `${CACHE_KEYS.HADITH_SECTION_PREFIX}${cleanBook}:${section}`;
    const cached = await readCache<HadithSectionPayload>(cacheKey);
    if (cached && cached.hadiths.length > 0) {
      return cached;
    }

    const [engData, araData] = await Promise.all([
      fetchHadithJsonWithFallback<{ metadata?: any; hadiths?: any[] }>(
        `editions/eng-${cleanBook}/sections/${section}`
      ),
      fetchHadithJsonWithFallback<{ metadata?: any; hadiths?: any[] }>(
        `editions/ara-${cleanBook}/sections/${section}`
      ).catch(() => null),
    ]);

    const arabicByNumber = new Map<number, string>();
    for (const item of araData?.hadiths || []) {
      if (typeof item.hadithnumber === 'number') {
        arabicByNumber.set(item.hadithnumber, item.text || '');
      }
    }

    const sectionRecord: Record<string, string> = engData?.metadata?.section || {};
    const sections = Object.entries(sectionRecord)
      .map(([k, title]) => ({ number: Number(k), title: String(title || `Chapter ${k}`) }))
      .filter((s) => Number.isFinite(s.number) && s.number >= 0 && s.title.trim().length > 0)
      .sort((a, b) => a.number - b.number);

    const hadiths: HadithEntry[] = (engData?.hadiths || []).map((h) => ({
      hadithNumber: h.hadithnumber,
      arabicNumber: h.arabicnumber,
      arabic: arabicByNumber.get(h.hadithnumber) || '',
      english: (h.text || '').trim(),
      grades: Array.isArray(h.grades) ? h.grades : [],
      reference: h.reference,
    }));

    const payload: HadithSectionPayload = {
      book: cleanBook,
      bookName: engData?.metadata?.name || HADITH_BOOKS.find((b) => b.id === cleanBook)?.name || cleanBook,
      section,
      sectionTitle: sectionRecord[String(section)] || `Section ${section}`,
      sections,
      hadiths,
    };

    if (payload.hadiths.length > 0) {
      await writeCache(cacheKey, payload);
    }
    return payload;
  },

  async getHadithByNumber(book: string, hadithNumber: number): Promise<HadithEntry & { bookName: string }> {
    const cleanBook = book.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
    const [engData, araData] = await Promise.all([
      fetchHadithJsonWithFallback<{ metadata?: any; hadiths?: any[] }>(`editions/eng-${cleanBook}/${hadithNumber}`),
      fetchHadithJsonWithFallback<{ metadata?: any; hadiths?: any[] }>(
        `editions/ara-${cleanBook}/${hadithNumber}`
      ).catch(() => null),
    ]);

    const eng = engData?.hadiths?.[0];
    const ara = araData?.hadiths?.[0];
    if (!eng) {
      throw new Error(`Hadith #${hadithNumber} not found in ${cleanBook}`);
    }

    return {
      bookName: engData?.metadata?.name || cleanBook,
      hadithNumber: eng.hadithnumber,
      arabicNumber: eng.arabicnumber,
      arabic: ara?.text || '',
      english: (eng.text || '').trim(),
      grades: Array.isArray(eng.grades) ? eng.grades : [],
      reference: eng.reference,
    };
  },

  async getAdhkarCategories(): Promise<AdhkarCategory[]> {
    const cached = await readCache<AdhkarCategory[]>(CACHE_KEYS.ADHKAR_ALL);
    if (cached && cached.length > 0) {
      return cached;
    }

    const fetchDataset = async (filename: string): Promise<any[]> => {
      for (const base of [ADHKAR_CDN_BASE, ADHKAR_RAW_BASE]) {
        try {
          const res = await fetchWithTimeout(`${base}/${filename}`, 9000);
          if (res.ok) return (await res.json()) as any[];
        } catch {
          // try mirror
        }
      }
      throw new Error(`Failed to fetch Adhkar ${filename}`);
    };

    const [enList, arList] = await Promise.all([
      fetchDataset('en.json'),
      fetchDataset('ar.json').catch(() => []),
    ]);

    const arCatMap = new Map<number, any>();
    for (const c of arList) {
      arCatMap.set(c.id, c);
    }

    const categories: AdhkarCategory[] = enList.map((cat) => {
      const arCat = arCatMap.get(cat.id);
      const arItems = new Map<number, any>();
      for (const item of arCat?.array || []) {
        arItems.set(item.id, item);
      }

      const entries: AdhkarEntry[] = (cat.array || []).map((item: any) => {
        const arItem = arItems.get(item.id);
        return {
          id: `hisn-${cat.id}-${item.id}`,
          categoryId: cat.id,
          categoryTitle: cat.category,
          categoryArabic: arCat?.category || '',
          arabic: arItem?.text || '',
          english: (item.text || '').trim(),
          targetCount: Number(item.count) > 0 ? Number(item.count) : 1,
        };
      });

      return {
        id: cat.id,
        title: cat.category,
        arabicTitle: arCat?.category || '',
        entries,
      };
    });

    if (categories.length > 0) {
      await writeCache(CACHE_KEYS.ADHKAR_ALL, categories);
    }
    return categories;
  },
};
