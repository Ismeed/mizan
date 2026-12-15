import { aiService } from '../services/ai.service';
import { QURAN_VERSES, HADITH_COLLECTION, ADHKAR_COLLECTION } from '../data/islamicLibrary';

describe('MIZAN Zakat-First AI & Islamic Library Consistency', () => {
  test('provides contextual explanation and Qur\'an/Hadith citations for Zakat results prompts', () => {
    const res = aiService.getLiveKnowledgeResponse(
      'Explain my Zakat calculation (MALIKI school): Declared ₦1,000,000, Total Zakat Due ₦25,000.'
    );
    expect(res.content).toContain('Net Zakatable Wealth');
    expect(res.content).toContain('2.5%');
    expect(res.sources && res.sources.length).toBeGreaterThan(0);
  });

  test('covers agriculture and livestock Zakat citations accurately', () => {
    const agri = aiService.getLiveKnowledgeResponse('Explain Zakat on Agriculture');
    expect(agri.content).toContain('10%');
    expect(agri.content).toContain('5%');
    expect(agri.sources?.some(s => s.reference.includes('6:141'))).toBe(true);

    const livestock = aiService.getLiveKnowledgeResponse('Explain Zakat on Livestock (5 Camels)');
    expect(livestock.content).toContain('Due in Kind');
    expect(livestock.content).toContain('5 camels');
  });

  test('provides verified guidance for Qur\'an, Hadith, and Adhkar prompts', () => {
    const quranRes = aiService.getLiveKnowledgeResponse(QURAN_VERSES[0].aiPrompt);
    expect(quranRes.content).toContain('9:103');

    const hadithRes = aiService.getLiveKnowledgeResponse(HADITH_COLLECTION[0].aiPrompt);
    expect(hadithRes.content).toContain('Niyyah');

    const dhikrRes = aiService.getLiveKnowledgeResponse(ADHKAR_COLLECTION[0].aiPrompt);
    expect(dhikrRes.content).toContain('SubhanAllah');
  });

  test('keeps curated Qur\'an, Hadith, and Adhkar collections populated with authentic sources', () => {
    expect(QURAN_VERSES.length).toBeGreaterThanOrEqual(4);
    expect(HADITH_COLLECTION.length).toBeGreaterThanOrEqual(4);
    expect(ADHKAR_COLLECTION.length).toBeGreaterThanOrEqual(5);
    ADHKAR_COLLECTION.forEach(item => {
      expect(item.targetCount).toBeGreaterThan(0);
      expect(item.arabic.length).toBeGreaterThan(0);
      expect(item.source.length).toBeGreaterThan(0);
    });
  });

  test('refuses to hallucinate or attach unrelated citations for unverified questions', () => {
    const res = aiService.getLiveKnowledgeResponse('What is the ruling on futuristic space station leases?');
    expect(res.content).toContain('will never guess or fabricate');
    expect(res.sources).toEqual([]);
  });

  test('responds warmly to greetings without fabricated citations', () => {
    const res = aiService.getLiveKnowledgeResponse('Assalamu Alaikum');
    expect(res.content).toContain('Wa Alaikum Assalam');
    expect(res.sources).toEqual([]);
  });
});
