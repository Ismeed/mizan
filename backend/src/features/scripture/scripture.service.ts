const HADITH_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';
const ADHKAR_CDN_BASE = 'https://cdn.jsdelivr.net/gh/YousefAsalya/Islamic-Pro-azkar-API@main/data';
const ADHKAR_RAW_BASE = 'https://raw.githubusercontent.com/YousefAsalya/Islamic-Pro-azkar-API/main/data';

interface CachedToken {
  token: string;
  expiresAt: number;
}

export interface QuranChapterDTO {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName: string;
  versesCount: number;
  revelationPlace: string;
}

export interface QuranVerseDTO {
  id: number;
  verseNumber: number;
  verseKey: string;
  arabic: string;
  translation: string;
  translator: string;
  juzNumber: number;
  pageNumber: number;
}

export interface HadithEntryDTO {
  hadithNumber: number;
  arabicNumber?: number;
  arabic: string;
  english: string;
  grades: Array<{ name: string; grade: string }>;
  reference?: { book?: number; hadith?: number };
}

export interface AdhkarEntryDTO {
  id: string;
  categoryId: number;
  categoryTitle: string;
  categoryArabic: string;
  arabic: string;
  english: string;
  targetCount: number;
  audioPath?: string;
}

let cachedQfToken: CachedToken | null = null;

function getQfConfig() {
  const env = (process.env.QF_ENV || 'production').toLowerCase();
  const isPrelive = env === 'prelive';
  return {
    clientId: process.env.QF_CLIENT_ID || '',
    clientSecret: process.env.QF_CLIENT_SECRET || '',
    oauthBase: isPrelive
      ? 'https://prelive-oauth2.quran.foundation'
      : 'https://oauth2.quran.foundation',
    apiBase: isPrelive
      ? 'https://apis-prelive.quran.foundation'
      : 'https://apis.quran.foundation',
  };
}

function stripFootnotes(html: string): string {
  return html
    .replace(/<sup[^>]*>.*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function getQfAccessToken(forceRefresh = false): Promise<string> {
  const { clientId, clientSecret, oauthBase } = getQfConfig();
  if (!clientId || !clientSecret) {
    throw new Error('Quran Foundation credentials are not configured on the server.');
  }

  if (!forceRefresh && cachedQfToken && Date.now() < cachedQfToken.expiresAt) {
    return cachedQfToken.token;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const res = await fetch(`${oauthBase}/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials&scope=content.quran.read%20content.translations.read%20content.tafsirs.read%20content.audio.read',
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Quran Foundation token error (${res.status}): ${errText.slice(0, 160)}`);
  }

  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) {
    throw new Error('Quran Foundation token response missing access_token');
  }

  const ttlMs = Math.max(60, (data.expires_in ?? 3600) - 60) * 1000;
  cachedQfToken = {
    token: data.access_token,
    expiresAt: Date.now() + ttlMs,
  };
  return cachedQfToken.token;
}

async function fetchQfJson<T>(path: string): Promise<T> {
  const { clientId, apiBase } = getQfConfig();
  let token = await getQfAccessToken(false);

  let res = await fetch(`${apiBase}${path}`, {
    headers: {
      'x-auth-token': token,
      'x-client-id': clientId,
    },
  });

  if (res.status === 401) {
    cachedQfToken = null;
    token = await getQfAccessToken(true);
    res = await fetch(`${apiBase}${path}`, {
      headers: {
        'x-auth-token': token,
        'x-client-id': clientId,
      },
    });
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Quran Foundation API error (${res.status}): ${errText.slice(0, 160)}`);
  }

  return (await res.json()) as T;
}

/**
 * Fetches JSON from fawazahmed0/hadith-api@1 with automatic .min.json -> .json fallback
 * as recommended by the upstream docs.
 */
export async function fetchHadithWithFallback<T>(endpoint: string): Promise<T> {
  const clean = endpoint.replace(/^\/+/, '').replace(/(\.min)?\.json$/i, '');
  const urls = [
    `${HADITH_CDN_BASE}/${clean}.min.json`,
    `${HADITH_CDN_BASE}/${clean}.json`,
  ];

  let lastError: unknown = null;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        return (await res.json()) as T;
      }
      lastError = new Error(`HTTP ${res.status} for ${url}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Failed to fetch hadith endpoint');
}

export const scriptureService = {
  async getQuranChapters(): Promise<QuranChapterDTO[]> {
    const data = await fetchQfJson<{ chapters: any[] }>('/content/api/v4/chapters?language=en');
    return (data.chapters || []).map((c) => ({
      id: c.id,
      nameSimple: c.name_simple,
      nameArabic: c.name_arabic,
      translatedName: c.translated_name?.name || c.name_simple,
      versesCount: c.verses_count,
      revelationPlace: c.revelation_place,
    }));
  },

  async getQuranChapterVerses(
    chapterNumber: number,
    options: { page?: number; perPage?: number; translationId?: number } = {}
  ): Promise<{ verses: QuranVerseDTO[]; pagination: { currentPage: number; totalPages: number; totalRecords: number } }> {
    const page = Math.max(1, options.page ?? 1);
    const perPage = Math.min(50, Math.max(1, options.perPage ?? 50));
    const translationId = options.translationId ?? 20;

    const query =
      `/content/api/v4/verses/by_chapter/${chapterNumber}` +
      `?language=en&translations=${translationId}` +
      `&fields=text_uthmani,verse_key` +
      `&translation_fields=resource_name,text` +
      `&page=${page}&per_page=${perPage}`;

    const data = await fetchQfJson<{ verses: any[]; pagination: any }>(query);
    const verses: QuranVerseDTO[] = (data.verses || []).map((v) => {
      const tr = v.translations?.[0];
      return {
        id: v.id,
        verseNumber: v.verse_number,
        verseKey: v.verse_key,
        arabic: v.text_uthmani || '',
        translation: tr?.text ? stripFootnotes(tr.text) : '',
        translator: tr?.resource_name || 'Saheeh International',
        juzNumber: v.juz_number,
        pageNumber: v.page_number,
      };
    });

    return {
      verses,
      pagination: {
        currentPage: data.pagination?.current_page ?? page,
        totalPages: data.pagination?.total_pages ?? 1,
        totalRecords: data.pagination?.total_records ?? verses.length,
      },
    };
  },

  async getHadithEditions() {
    return fetchHadithWithFallback<Record<string, any>>('editions');
  },

  async getHadithSection(book: string, section: number) {
    const cleanBook = book.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
    const [engData, araData] = await Promise.all([
      fetchHadithWithFallback<{ metadata: any; hadiths: any[] }>(`editions/eng-${cleanBook}/sections/${section}`),
      fetchHadithWithFallback<{ metadata: any; hadiths: any[] }>(`editions/ara-${cleanBook}/sections/${section}`).catch(
        () => null
      ),
    ]);

    const arabicMap = new Map<number, string>();
    for (const h of araData?.hadiths || []) {
      if (typeof h.hadithnumber === 'number') {
        arabicMap.set(h.hadithnumber, h.text || '');
      }
    }

    const hadiths: HadithEntryDTO[] = (engData.hadiths || []).map((h) => ({
      hadithNumber: h.hadithnumber,
      arabicNumber: h.arabicnumber,
      arabic: arabicMap.get(h.hadithnumber) || '',
      english: h.text || '',
      grades: Array.isArray(h.grades) ? h.grades : [],
      reference: h.reference,
    }));

    return {
      book: cleanBook,
      bookName: engData.metadata?.name || cleanBook,
      section,
      sectionTitle: engData.metadata?.section?.[String(section)] || `Section ${section}`,
      sections: engData.metadata?.section || {},
      hadiths,
    };
  },

  async getHadithByNumber(book: string, hadithNumber: number): Promise<HadithEntryDTO & { bookName: string }> {
    const cleanBook = book.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
    const [engData, araData] = await Promise.all([
      fetchHadithWithFallback<{ metadata: any; hadiths: any[] }>(`editions/eng-${cleanBook}/${hadithNumber}`),
      fetchHadithWithFallback<{ metadata: any; hadiths: any[] }>(`editions/ara-${cleanBook}/${hadithNumber}`).catch(
        () => null
      ),
    ]);

    const eng = engData.hadiths?.[0];
    const ara = araData?.hadiths?.[0];
    if (!eng) {
      throw new Error(`Hadith ${hadithNumber} not found in ${cleanBook}`);
    }

    return {
      bookName: engData.metadata?.name || cleanBook,
      hadithNumber: eng.hadithnumber,
      arabicNumber: eng.arabicnumber,
      arabic: ara?.text || '',
      english: eng.text || '',
      grades: Array.isArray(eng.grades) ? eng.grades : [],
      reference: eng.reference,
    };
  },

  async getAdhkarCategories(): Promise<Array<{ id: number; title: string; arabicTitle: string; entries: AdhkarEntryDTO[] }>> {
    const fetchJsonWithRawFallback = async (file: string) => {
      for (const base of [ADHKAR_CDN_BASE, ADHKAR_RAW_BASE]) {
        try {
          const res = await fetch(`${base}/${file}`);
          if (res.ok) return (await res.json()) as any[];
        } catch {
          // try fallback host
        }
      }
      throw new Error(`Failed to fetch Adhkar file ${file}`);
    };

    const [enCats, arCats] = await Promise.all([
      fetchJsonWithRawFallback('en.json'),
      fetchJsonWithRawFallback('ar.json').catch(() => []),
    ]);

    const arCatMap = new Map<number, any>();
    for (const c of arCats) {
      arCatMap.set(c.id, c);
    }

    return enCats.map((cat) => {
      const arCat = arCatMap.get(cat.id);
      const arItemMap = new Map<number, any>();
      for (const item of arCat?.array || []) {
        arItemMap.set(item.id, item);
      }

      const entries: AdhkarEntryDTO[] = (cat.array || []).map((item: any) => {
        const arItem = arItemMap.get(item.id);
        return {
          id: `${cat.id}-${item.id}`,
          categoryId: cat.id,
          categoryTitle: cat.category,
          categoryArabic: arCat?.category || '',
          arabic: arItem?.text || '',
          english: (item.text || '').trim(),
          targetCount: Number(item.count) > 0 ? Number(item.count) : 1,
          audioPath: item.audio,
        };
      });

      return {
        id: cat.id,
        title: cat.category,
        arabicTitle: arCat?.category || '',
        entries,
      };
    });
  },
};
