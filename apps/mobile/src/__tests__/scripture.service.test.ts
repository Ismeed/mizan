jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => store.get(key) ?? null),
      setItem: jest.fn(async (key: string, val: string) => {
        store.set(key, val);
      }),
      clear: jest.fn(async () => {
        store.clear();
      }),
    },
  };
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  fetchHadithJsonWithFallback,
  HADITH_BOOKS,
  SURAH_START_PAGES,
  scriptureService,
} from '../services/scripture.service';

describe('Scripture Service (Mushaf Pages, Top 6 Serial Hadith & Hisn al-Muslim)', () => {
  beforeEach(async () => {
    await (AsyncStorage as any).clear();
    jest.restoreAllMocks();
  });

  test('provides exact 114 Surah start pages and Top 6 Kutub al-Sittah books', () => {
    expect(SURAH_START_PAGES.length).toBe(114);
    expect(SURAH_START_PAGES[0]).toBe(1);
    expect(SURAH_START_PAGES[1]).toBe(2);
    expect(SURAH_START_PAGES[113]).toBe(604);

    expect(HADITH_BOOKS.length).toBe(6);
    expect(HADITH_BOOKS.map((b) => b.id)).toEqual([
      'bukhari',
      'muslim',
      'abudawud',
      'tirmidhi',
      'nasai',
      'ibnmajah',
    ]);
  });

  test('fetchHadithJsonWithFallback falls back from .min.json to .json when minified URL fails', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(async (input: any) => {
      const url = String(input);
      if (url.endsWith('.min.json')) {
        return { ok: false, status: 404, json: async () => ({}) } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          metadata: { name: 'Sunan Abi Dawud' },
          hadiths: [{ hadithnumber: 1035, text: 'Fallback OK' }],
        }),
      } as Response;
    });

    const data = await fetchHadithJsonWithFallback<any>('editions/eng-abudawud/1035');
    expect(data.hadiths[0].text).toBe('Fallback OK');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0][0])).toContain('1035.min.json');
    expect(String(fetchMock.mock.calls[1][0])).toContain('1035.json');
  });

  test('sorts Hadith book chapters and section narrations strictly serially', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (input: any) => {
      const url = String(input);
      if (url.includes('info.min.json')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            bukhari: {
              metadata: {
                name: 'Sahih al Bukhari',
                sections: { '2': 'Belief', '0': '', '1': 'Revelation' },
                section_details: {
                  '1': { hadithnumber_first: 1, hadithnumber_last: 7 },
                  '2': { hadithnumber_first: 8, hadithnumber_last: 58 },
                },
              },
            },
          }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          metadata: { name: 'Sahih al Bukhari', section: { '1': 'Revelation' } },
          hadiths: [
            { hadithnumber: 3, text: 'Third' },
            { hadithnumber: 1, text: 'First' },
            { hadithnumber: 2, text: 'Second' },
          ],
        }),
      } as Response;
    });

    const chapters = await scriptureService.getHadithBookChapters('bukhari');
    expect(chapters.map((c) => c.number)).toEqual([1, 2]);

    const section = await scriptureService.getHadithSection('bukhari', 1);
    expect(section.hadiths.map((h) => h.hadithNumber)).toEqual([1, 2, 3]);
  });

  test('getQuranMushafPage strips duplicate leading Bismillah on Surah 2 page 2', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (input: any) => {
      const url = String(input);
      if (url.endsWith('/surah')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            data: [{ number: 2, englishName: 'Al-Baqara', name: 'سُورَةُ البَقَرَةِ', englishNameTranslation: 'The Cow', numberOfAyahs: 286, revelationType: 'Medinan' }],
          }),
        } as Response;
      }
      if (url.includes('/page/2/quran-uthmani')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            data: {
              ayahs: [
                { number: 8, numberInSurah: 1, juz: 1, text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ', surah: { number: 2, englishName: 'Al-Baqara', name: 'سُورَةُ البَقَرَةِ' } },
              ],
            },
          }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { ayahs: [{ text: 'Alif, Lam, Meem.' }] } }),
      } as Response;
    });

    const page = await scriptureService.getQuranMushafPage(2);
    expect(page.pageNumber).toBe(2);
    expect(page.verses[0].arabic).toBe('الٓمٓ');
    expect(page.verses[0].translation).toBe('Alif, Lam, Meem.');
  });

  test('getAdhkarCategories merges English and Arabic Hisn al-Muslim items by ID', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (input: any) => {
      const url = String(input);
      if (url.endsWith('/en.json')) {
        return {
          ok: true,
          status: 200,
          json: async () => [
            { id: 27, category: 'Morning and Evening', array: [{ id: 1, text: 'Ayat al-Kursi', count: 1 }] },
          ],
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => [
          { id: 27, category: 'أذكار الصباح والمساء', array: [{ id: 1, text: 'آية الكرسي', count: 1 }] },
        ],
      } as Response;
    });

    const categories = await scriptureService.getAdhkarCategories();
    expect(categories.length).toBe(1);
    expect(categories[0].arabicTitle).toBe('أذكار الصباح والمساء');
    expect(categories[0].entries[0].arabic).toBe('آية الكرسي');
    expect(categories[0].entries[0].targetCount).toBe(1);
  });
});
