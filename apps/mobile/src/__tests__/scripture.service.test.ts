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
import { fetchHadithJsonWithFallback, scriptureService } from '../services/scripture.service';

describe('Scripture Service (Quran, Hadith .min.json fallback & Adhkar)', () => {
  beforeEach(async () => {
    await (AsyncStorage as any).clear();
    jest.restoreAllMocks();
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

  test('getQuranChapters maps 114 surahs cleanly from fallback when local backend is offline', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (input: any) => {
      const url = String(input);
      if (url.includes('/scripture/quran/chapters')) {
        throw new Error('ECONNREFUSED');
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: [
            {
              number: 1,
              englishName: 'Al-Faatiha',
              name: 'الفاتحة',
              englishNameTranslation: 'The Opening',
              numberOfAyahs: 7,
              revelationType: 'Meccan',
            },
          ],
        }),
      } as Response;
    });

    const chapters = await scriptureService.getQuranChapters();
    expect(chapters.length).toBe(1);
    expect(chapters[0].nameSimple).toBe('Al-Faatiha');
    expect(chapters[0].versesCount).toBe(7);
  });

  test('getAdhkarCategories merges English and Arabic Hisn al-Muslim items by ID', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (input: any) => {
      const url = String(input);
      if (url.endsWith('/en.json')) {
        return {
          ok: true,
          status: 200,
          json: async () => [
            {
              id: 27,
              category: 'Morning and Evening',
              array: [{ id: 1, text: 'Ayat al-Kursi', count: 1 }],
            },
          ],
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => [
          {
            id: 27,
            category: 'أذكار الصباح والمساء',
            array: [{ id: 1, text: 'آية الكرسي', count: 1 }],
          },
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
