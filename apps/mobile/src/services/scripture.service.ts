import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants/api';

const HADITH_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';
const ALQURAN_CLOUD_BASE = 'https://api.alquran.cloud/v1';
const ADHKAR_CDN_BASE = 'https://cdn.jsdelivr.net/gh/YousefAsalya/Islamic-Pro-azkar-API@main/data';
const ADHKAR_RAW_BASE = 'https://raw.githubusercontent.com/YousefAsalya/Islamic-Pro-azkar-API/main/data';

const CACHE_KEYS = {
  QURAN_CHAPTERS: 'mizan:scripture:quran:chapters:v3',
  QURAN_PAGE_PREFIX: 'mizan:scripture:quran:page:v1:',
  HADITH_INFO: 'mizan:scripture:hadith:info:v1',
  HADITH_SECTION_PREFIX: 'mizan:scripture:hadith:section:v2:',
  ADHKAR_ALL: 'mizan:scripture:adhkar:all:v1',
};

// Exact Madinah Mushaf (Hafs 'an 'Asim) starting page [1..604] for Surahs 1..114
export const SURAH_START_PAGES: number[] = [
  1, 2, 50, 77, 106, 128, 151, 177, 187, 208, 221, 235, 249, 255, 262, 267, 282, 293,
  305, 312, 322, 332, 342, 350, 359, 367, 377, 385, 396, 404, 411, 415, 418, 428, 434, 440,
  446, 453, 458, 467, 477, 483, 489, 496, 499, 502, 507, 511, 515, 518, 520, 523, 526, 528,
  531, 534, 537, 542, 545, 549, 551, 553, 554, 556, 558, 560, 562, 564, 566, 568, 570, 572,
  574, 575, 577, 578, 580, 582, 583, 585, 586, 587, 587, 589, 590, 591, 591, 592, 593, 594,
  595, 595, 596, 596, 597, 597, 598, 598, 599, 599, 600, 600, 601, 601, 601, 602, 602, 602,
  603, 603, 603, 604, 604, 604,
];

function normalizeArabicDisplay(text: string): string {
  return (text || '')
    .replace(/\u0627\u0653/g, '\u0622')
    .replace(/\u06e1/g, '\u0652')
    .replace(/\u0671/g, '\u0627');
}

function stripLeadingBismillah(text: string, chapterId: number, verseNumber: number): string {
  if (verseNumber !== 1 || chapterId === 1 || chapterId === 9) {
    return text;
  }
  return text
    .replace(/^\uFEFF?\s*بِسْمِ\s+ٱ?للَّهِ\s+ٱ?لرَّحْمَ[ٰـ]?نِ\s+ٱ?لرَّحِيمِ\s*/u, '')
    .trim();
}

export function toArabicIndicDigits(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((ch) => digits[Number(ch)] ?? ch)
    .join('');
}

export interface QuranChapter {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName: string;
  versesCount: number;
  revelationPlace: string;
  startPage: number;
}

export interface QuranVerse {
  id: number;
  chapterId: number;
  surahName: string;
  surahArabic: string;
  verseNumber: number;
  verseKey: string;
  arabic: string;
  translation: string;
  translator: string;
  juzNumber: number;
  pageNumber: number;
}

export interface QuranMushafPage {
  pageNumber: number;
  juzNumber: number;
  verses: QuranVerse[];
}

export interface HadithBookMeta {
  id: string;
  rank: number;
  name: string;
  arabicName: string;
  shortLabel: string;
  subtitle: string;
  defaultSection: number;
}

export interface HadithChapterSummary {
  number: number;
  title: string;
  hadithStart?: number;
  hadithEnd?: number;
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

// Top 6 Authentic Hadith Collections (Kutub al-Sittah)
export const HADITH_BOOKS: HadithBookMeta[] = [
  {
    id: 'bukhari',
    rank: 1,
    name: 'Sahih al-Bukhari',
    arabicName: 'صحيح البخاري',
    shortLabel: 'Bukhari',
    subtitle: 'Imam Muhammad ibn Ismail al-Bukhari · 97 Books',
    defaultSection: 1,
  },
  {
    id: 'muslim',
    rank: 2,
    name: 'Sahih Muslim',
    arabicName: 'صحيح مسلم',
    shortLabel: 'Muslim',
    subtitle: 'Imam Muslim ibn al-Hajjaj · 57 Books',
    defaultSection: 1,
  },
  {
    id: 'abudawud',
    rank: 3,
    name: 'Sunan Abi Dawud',
    arabicName: 'سنن أبي داود',
    shortLabel: 'Abu Dawud',
    subtitle: 'Imam Abu Dawud al-Sijistani · 43 Books',
    defaultSection: 1,
  },
  {
    id: 'tirmidhi',
    rank: 4,
    name: 'Jami at-Tirmidhi',
    arabicName: 'جامع الترمذي',
    shortLabel: 'Tirmidhi',
    subtitle: 'Imam Muhammad ibn Isa at-Tirmidhi · 49 Books',
    defaultSection: 1,
  },
  {
    id: 'nasai',
    rank: 5,
    name: "Sunan an-Nasa'i",
    arabicName: 'سنن النسائي',
    shortLabel: "Nasa'i",
    subtitle: "Imam Ahmad ibn Shu'ayb an-Nasa'i · 51 Books",
    defaultSection: 1,
  },
  {
    id: 'ibnmajah',
    rank: 6,
    name: 'Sunan Ibn Majah',
    arabicName: 'سنن ابن ماجه',
    shortLabel: 'Ibn Majah',
    subtitle: 'Imam Muhammad ibn Yazid Ibn Majah · 38 Books',
    defaultSection: 1,
  },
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

    if (hasConfiguredBackend() || process.env.EXPO_PUBLIC_API_URL) {
      try {
        const timeout = isLocalBackendUrl(API_URL) ? 900 : 5000;
        const res = await fetchWithTimeout(`${API_URL}/scripture/quran/chapters`, timeout);
        if (res.ok) {
          const json = await res.json();
          const chapters: QuranChapter[] = (json?.data?.chapters || []).map((c: any) => ({
            ...c,
            startPage: c.startPage || SURAH_START_PAGES[(c.id || 1) - 1] || 1,
          }));
          if (chapters.length === 114) {
            await writeCache(CACHE_KEYS.QURAN_CHAPTERS, chapters);
            return chapters;
          }
        }
      } catch {
        // Fall through to Al Quran Cloud
      }
    }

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
        startPage: SURAH_START_PAGES[(s.number || 1) - 1] || 1,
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

  async getQuranMushafPage(pageNumber: number): Promise<QuranMushafPage> {
    const clampedPage = Math.max(1, Math.min(604, Math.floor(pageNumber)));
    const cacheKey = `${CACHE_KEYS.QURAN_PAGE_PREFIX}${clampedPage}`;
    const cached = await readCache<QuranMushafPage>(cacheKey);
    if (cached && cached.verses.length > 0) {
      return cached;
    }

    // Load chapter names map so Surah headers on page work even from backend DTO
    const chapterList = await scriptureService.getQuranChapters().catch(() => []);
    const chapterMap = new Map<number, QuranChapter>(chapterList.map((c) => [c.id, c]));

    if (hasConfiguredBackend() || process.env.EXPO_PUBLIC_API_URL) {
      try {
        const timeout = isLocalBackendUrl(API_URL) ? 900 : 5000;
        const res = await fetchWithTimeout(`${API_URL}/scripture/quran/pages/${clampedPage}`, timeout);
        if (res.ok) {
          const json = await res.json();
          const rawVerses: any[] = json?.data?.verses || [];
          if (rawVerses.length > 0) {
            const verses: QuranVerse[] = rawVerses.map((v) => {
              const chId = Number(v.chapterId || String(v.verseKey || '1:1').split(':')[0]);
              const ch = chapterMap.get(chId);
              return {
                id: v.id,
                chapterId: chId,
                surahName: ch?.nameSimple || `Surah ${chId}`,
                surahArabic: ch?.nameArabic || '',
                verseNumber: v.verseNumber,
                verseKey: v.verseKey,
                arabic: stripLeadingBismillah((v.arabic || '').replace(/^\uFEFF/, ''), chId, v.verseNumber),
                translation: v.translation || '',
                translator: v.translator || 'Saheeh International',
                juzNumber: v.juzNumber || 1,
                pageNumber: v.pageNumber || clampedPage,
              };
            });
            const pageObj: QuranMushafPage = {
              pageNumber: clampedPage,
              juzNumber: verses[0]?.juzNumber || 1,
              verses,
            };
            await writeCache(cacheKey, pageObj);
            return pageObj;
          }
        }
      } catch {
        // Fall through to Al Quran Cloud
      }
    }

    const [arRes, enRes] = await Promise.all([
      fetchWithTimeout(`${ALQURAN_CLOUD_BASE}/page/${clampedPage}/quran-uthmani`, 10000),
      fetchWithTimeout(`${ALQURAN_CLOUD_BASE}/page/${clampedPage}/en.sahih`, 10000),
    ]);
    if (!arRes.ok) {
      throw new Error(`Unable to load Mushaf Page ${clampedPage}`);
    }
    const arJson = await arRes.json();
    const enJson = enRes.ok ? await enRes.json() : null;

    const arAyahs: any[] = arJson?.data?.ayahs || [];
    const enAyahs: any[] = enJson?.data?.ayahs || [];

    const verses: QuranVerse[] = arAyahs.map((a, idx) => {
      const en = enAyahs[idx];
      const chId = Number(a.surah?.number || 1);
      const vNum = Number(a.numberInSurah || 1);
      return {
        id: a.number || idx + 1,
        chapterId: chId,
        surahName: a.surah?.englishName || chapterMap.get(chId)?.nameSimple || `Surah ${chId}`,
        surahArabic: normalizeArabicDisplay(a.surah?.name || chapterMap.get(chId)?.nameArabic || ''),
        verseNumber: vNum,
        verseKey: `${chId}:${vNum}`,
        arabic: stripLeadingBismillah((a.text || '').replace(/^\uFEFF/, ''), chId, vNum),
        translation: (en?.text || '').trim(),
        translator: 'Saheeh International',
        juzNumber: Number(a.juz || 1),
        pageNumber: clampedPage,
      };
    });

    const pageObj: QuranMushafPage = {
      pageNumber: clampedPage,
      juzNumber: verses[0]?.juzNumber || 1,
      verses,
    };

    if (verses.length > 0) {
      await writeCache(cacheKey, pageObj);
    }
    return pageObj;
  },

  async getHadithBookChapters(book: string): Promise<HadithChapterSummary[]> {
    const cleanBook = book.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
    let info = await readCache<Record<string, any>>(CACHE_KEYS.HADITH_INFO);
    if (!info) {
      info = await fetchHadithJsonWithFallback<Record<string, any>>('info');
      await writeCache(CACHE_KEYS.HADITH_INFO, info);
    }

    const meta = info?.[cleanBook]?.metadata;
    const sections: Record<string, string> = meta?.sections || {};
    const details: Record<string, { hadithnumber_first?: number; hadithnumber_last?: number }> =
      meta?.section_details || {};

    return Object.entries(sections)
      .map(([k, title]) => ({
        number: Number(k),
        title: String(title || '').trim(),
        hadithStart: details[k]?.hadithnumber_first,
        hadithEnd: details[k]?.hadithnumber_last,
      }))
      .filter((c) => Number.isFinite(c.number) && c.title.length > 0)
      .sort((a, b) => a.number - b.number);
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
      const num = Number(item.hadithnumber);
      if (Number.isFinite(num)) {
        arabicByNumber.set(num, item.text || '');
      }
    }

    const sectionRecord: Record<string, string> = engData?.metadata?.section || {};
    const hadiths: HadithEntry[] = (engData?.hadiths || [])
      .map((h) => {
        const num = Number(h.hadithnumber);
        return {
          hadithNumber: num,
          arabicNumber: h.arabicnumber,
          arabic: arabicByNumber.get(num) || '',
          english: (h.text || '').trim(),
          grades: Array.isArray(h.grades) ? h.grades : [],
          reference: h.reference,
        };
      })
      .sort((a, b) => a.hadithNumber - b.hadithNumber);

    const payload: HadithSectionPayload = {
      book: cleanBook,
      bookName: engData?.metadata?.name || HADITH_BOOKS.find((b) => b.id === cleanBook)?.name || cleanBook,
      section,
      sectionTitle: sectionRecord[String(section)] || `Chapter ${section}`,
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
      hadithNumber: Number(eng.hadithnumber),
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
