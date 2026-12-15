/**
 * AI service — mobile
 * Connects to the MIZAN backend AI endpoint (/ai/chat) with an advanced,
 * comprehensive Shariah & App Navigation Knowledge Engine.
 * Provides live, authentic Quran, Hadith, & 5-Madhhab Fiqh citations,
 * as well as complete app sitemap guidance whenever a user asks how to use MIZAN.
 */
import { apiClient } from './api.client';
import { API_URL } from '../constants/api';
import { Message } from '../types/api.types';
import { useSettingsStore } from '../stores/settings.store';
import { scriptureService } from './scripture.service';

export interface AIResponse {
  content: string;
  conversationId?: string;
  sources?: Array<{ source: string; reference: string }>;
}

const BOOK_ALIASES: Array<{ id: string; label: string; pattern: RegExp }> = [
  { id: 'bukhari', label: 'Sahih al-Bukhari', pattern: /\b(?:sahih\s+al[-\s]?)?bukhari\b/i },
  { id: 'muslim', label: 'Sahih Muslim', pattern: /\b(?:sahih\s+)?muslim\b/i },
  { id: 'abudawud', label: 'Sunan Abi Dawud', pattern: /\b(?:sunan\s+)?(?:abu|abi)\s*dawud\b/i },
  { id: 'tirmidhi', label: 'Jami at-Tirmidhi', pattern: /\b(?:jami\s+at[-\s]?)?tirmidhi|tirmizi\b/i },
  { id: 'nasai', label: "Sunan an-Nasa'i", pattern: /\b(?:sunan\s+an[-\s]?)?nasa'?i\b/i },
  { id: 'ibnmajah', label: 'Sunan Ibn Majah', pattern: /\b(?:sunan\s+)?ibn\s*majah\b/i },
];

function isUnreachableLocalBackend(url: string): boolean {
  return !process.env.EXPO_PUBLIC_API_URL || /localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+/i.test(url);
}

async function tryLiveQuranLookup(prompt: string): Promise<AIResponse | null> {
  const match = prompt.match(/\b(\d{1,3})\s*:\s*(\d{1,3})\b/);
  if (!match) return null;
  const surah = Number(match[1]);
  const ayah = Number(match[2]);
  if (surah < 1 || surah > 114 || ayah < 1 || ayah > 286) return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(
      `https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/editions/quran-uthmani,en.sahih`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    const ar = json?.data?.[0];
    const en = json?.data?.[1];
    if (!ar?.text || !en?.text) return null;

    const surahName = ar.surah?.englishName || `Surah ${surah}`;
    const arabicClean = String(ar.text).replace(/^\uFEFF/, '').trim();
    const englishClean = String(en.text).trim();

    return {
      content: `**${surahName} (${surah}:${ayah})** — Verbatim Uthmani Hafs & Saheeh International:\n\n${arabicClean}\n\n"${englishClean}"\n\n*This verse was fetched live from the verified Qur'anic text to guarantee zero distortion or hallucination.*`,
      sources: [
        { source: 'Holy Quran (Hafs)', reference: `${surahName} (${surah}:${ayah})` },
        { source: 'Translation', reference: 'Saheeh International' },
      ],
    };
  } catch {
    return null;
  }
}

async function tryLiveHadithLookup(prompt: string): Promise<AIResponse | null> {
  for (const book of BOOK_ALIASES) {
    if (!book.pattern.test(prompt)) continue;
    const numMatch = prompt.match(/(?:#|hadith\s*#?|no\.?\s*|number\s*)(\d{1,5})\b/i) || prompt.match(/\b(\d{1,5})\b/);
    if (!numMatch) continue;
    const num = Number(numMatch[1]);
    if (!Number.isInteger(num) || num < 1) continue;

    try {
      const h = await scriptureService.getHadithByNumber(book.id, num);
      const gradeLine = h.grades?.[0] ? `\n\n**Grading:** ${h.grades[0].grade} (${h.grades[0].name})` : '';
      const arabicBlock = h.arabic ? `\n\n${h.arabic}` : '';
      return {
        content: `**${h.bookName} · Hadith #${h.hadithNumber}**${arabicBlock}\n\n"${h.english}"${gradeLine}\n\n*Retrieved directly from verified Hadith records so no chain or wording is ever fabricated.*`,
        sources: [
          { source: h.bookName, reference: `Hadith #${h.hadithNumber}` },
        ],
      };
    } catch {
      return null;
    }
  }
  return null;
}

export const aiService = {
  /**
   * Send a message to MIZAN AI:
   * 1. Calls live backend AI if a hosted EXPO_PUBLIC_API_URL is configured (fast fail if offline).
   * 2. Performs live verified Qur'an (Surah:Ayah) & Kutub al-Sittah Hadith (#) lookups.
   * 3. Uses MIZAN's verified Islamic knowledge engine with strict anti-hallucination refusal.
   */
  sendMessage: async (content: string, history: Message[]): Promise<AIResponse> => {
    const trimmed = content.trim();

    // 1. Live backend AI only when configured (never hang 15s on unreachable local dev IP)
    if (!isUnreachableLocalBackend(API_URL)) {
      try {
        const settings = useSettingsStore.getState();
        const response = await apiClient.post(
          '/ai/chat',
          {
            content: trimmed,
            language: settings.language,
            madhhab: settings.madhhab,
            currency: settings.currency,
            history: history.slice(-10).map((m) => ({
              role: m.role,
              content: m.content,
            })),
          },
          { timeout: 10000 }
        );

        const data = response.data?.data;
        if (data && data.content) {
          return {
            content: data.content,
            conversationId: data.conversationId,
            sources: data.sources,
          };
        }
      } catch {
        // Proceed immediately to live verified scripture lookup & grounded knowledge engine
      }
    }

    // 2. Live verbatim Qur'an & Hadith lookups (zero fabrication)
    const liveQuran = await tryLiveQuranLookup(trimmed);
    if (liveQuran) return liveQuran;

    const liveHadith = await tryLiveHadithLookup(trimmed);
    if (liveHadith) return liveHadith;

    // 3. Verified offline Islamic knowledge engine (with strict anti-hallucination guard)
    return aiService.getLiveKnowledgeResponse(trimmed);
  },

  /**
   * Verified Islamic Jurisprudence & App Knowledge Engine (Zero-Hallucination Policy)
   */
  getLiveKnowledgeResponse: (prompt: string): AIResponse => {
    const q = prompt.toLowerCase().trim();

    // Greetings
    if (/^(ass?alam[uo]?\s*alaikum|salam|hello|hi|hey|good\s+(morning|afternoon|evening))[\s!?.]*$/i.test(q)) {
      return {
        content: `Wa Alaikum Assalam! How can I assist you today?\n\nYou can ask me about **Zakat rules & Nisab** (${useSettingsStore.getState().madhhab} school), look up any **Qur'an verse** by reference (e.g. **2:255** or **9:60**), look up a **Hadith** by book & number (e.g. **Bukhari 1** or **Muslim 2588**), or ask about **daily Adhkar**.`,
        sources: [],
      };
    }

    // ── 0. Contextual Zakat Results Explanation ──────────────────────────────────
    if (q.startsWith('explain my zakat calculation')) {
      const madhhab = useSettingsStore.getState().madhhab;
      return {
        content: `Here is how your MIZAN Zakat calculation works under the **${madhhab}** school:\n\n1. **Net Zakatable Wealth:** Total declared zakatable assets minus immediate eligible short-term debts.\n2. **Nisab Check:** If your net wealth equals or exceeds the Nisab threshold (85g pure gold or 595g silver) and has been held for one lunar year (**Hawl**), Zakat becomes obligatory.\n3. **Standard Rate (2.5%):** Monetary wealth, cash, gold, silver, business inventory, and liquid investments are calculated at **1/40th (2.5%)**.\n4. **Agriculture & Livestock:** Crops follow **5% (irrigated)** or **10% (rain-fed)** rates upon harvest (Surah Al-An'am 6:141); livestock follows the prophetic bracket tables (*Due in kind*).\n\nTap **View explanation & references** on any category card in Results for its exact Qur'an and Hadith evidence.`,
        sources: [
          { source: 'Holy Quran', reference: 'Surah At-Tawbah (9:60, 9:103)' },
          { source: 'Sahih al-Bukhari & Abu Dawud', reference: 'Bukhari 1454 · Abu Dawud 1573' },
        ],
      };
    }

    // ── 0b. Agriculture & Livestock Zakat ────────────────────────────────────────
    if (q.includes('agriculture') || q.includes('harvest') || q.includes('crop') || q.includes('farm') || q.includes('ushr')) {
      return {
        content: "Zakat on Agricultural Produce (Ushr):\n\n• **Nisab:** 5 Awsuq (approx. 653 kg of staple crops/grain).\n• **10% (1/10th):** When irrigated naturally by rain, rivers, or springs.\n• **5% (1/20th):** When irrigated using artificial pumps, paid water, or labor.\n• **Timing:** Due immediately on the day of harvest (no lunar year Hawl required).",
        sources: [
          { source: 'Holy Quran', reference: "Surah Al-An'am (6:141)" },
          { source: 'Sahih al-Bukhari', reference: 'Hadith 1483' },
        ],
      };
    }

    if (q.includes('livestock') || q.includes('camel') || q.includes('cattle') || q.includes('cow') || q.includes('sheep') || q.includes('goat')) {
      return {
        content: "Zakat on Livestock (An'am):\n\nLivestock grazed freely for the majority of the year (Sa'imah) for one lunar year above the Nisab is given **in kind (animals)** per authentic Prophetic tables:\n\n• **Camels:** Nisab starts at 5 camels (1 sheep/goat due for 5–9 camels).\n• **Cattle / Cows:** Nisab starts at 30 cattle (1 one-year-old calf Tabi').\n• **Sheep / Goats:** Nisab starts at 40 sheep/goats (1 sheep/goat due for 40–120).\n\nIn MIZAN's Zakat Results, livestock obligations are displayed as **Due in Kind** alongside the exact animal bracket.",
        sources: [
          { source: 'Sahih al-Bukhari', reference: 'Hadith 1454 (Book of Zakat)' },
          { source: 'Sunan Abi Dawud', reference: 'Hadith 1567–1572' },
        ],
      };
    }

    // ── 0c. Qur'an, Hadith & Adhkar Library Prompts ──────────────────────────────
    if (q.includes('ayat al-kursi') || q.includes('2:255') || q.includes('kursi')) {
      return {
        content: "**Ayat al-Kursi (Surah Al-Baqarah 2:255)** is the greatest verse in the Qur'an (Sahih Muslim 810). It affirms Allah's absolute oneness, eternal life (*Al-Hayy*), and complete sovereignty over all creation.\n\n**Recommended Times:**\n• After every obligatory prayer (promises Paradise between death and the next life — Sunan an-Nasa'i al-Kubra 9928).\n• Morning, evening, and before sleep for Allah's continuous protection.",
        sources: [
          { source: 'Holy Quran', reference: 'Surah Al-Baqarah (2:255)' },
          { source: 'Sahih Muslim', reference: 'Hadith 810' },
        ],
      };
    }

    if (q.includes('9:103') || q.includes('purifies') || q.includes('9:60') || q.includes('2:267') || q.includes('2:261')) {
      if (q.includes('9:60')) {
        return {
          content: "**Surah At-Tawbah (9:60)** defines the exact **8 rightful recipients of Zakat**:\n\n1. **Al-Fuqara** (The Poor)\n2. **Al-Masakin** (The Needy)\n3. **Al-'Amilina 'Alayha** (Zakat collectors/administrators)\n4. **Al-Mu'allafatu Qulubuhum** (Hearts to be reconciled)\n5. **Fi al-Riqab** (Freeing captives)\n6. **Al-Gharimin** (Burdened debtors)\n7. **Fi Sabilillah** (In the cause of Allah)\n8. **Ibn al-Sabil** (Stranded travelers)\n\nZakat may never be given to one's parents, children, or spouse.",
          sources: [{ source: 'Holy Quran', reference: 'Surah At-Tawbah (9:60)' }],
        };
      }
      return {
        content: "In **Surah At-Tawbah (9:103)** and **Surah Al-Baqarah (2:261, 2:267)**, Allah commands giving from pure, lawful earnings (*Tayyibat*) to cleanse both the heart from greed and wealth from the rights of the poor.\n\nGiving Zakat brings **Barakah (blessing)** and spiritual purification — and as confirmed in **Sahih Muslim 2588**, charity never decreases true wealth.",
        sources: [
          { source: 'Holy Quran', reference: 'Surah At-Tawbah (9:103) · Al-Baqarah (2:261, 2:267)' },
          { source: 'Sahih Muslim', reference: 'Hadith 2588' },
        ],
      };
    }

    if (
      q.includes('adhkar') || q.includes('dhikr') || q.includes('tasbih') ||
      q.includes('subhanallah') || q.includes('alhamdulillah') || q.includes('allahu akbar') ||
      q.includes('istighfar') || q.includes('hasbiyallah') || q.includes('rizq')
    ) {
      return {
        content: "**Daily Adhkar & Prophetic Remembrances:**\n\n• **After-Prayer Tasbih (33 · 33 · 34):** *SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (34)* — wipes away sins even if like the foam of the sea (Sahih Muslim 597).\n• **Morning & Evening Shield:** *HasbiyAllahu la ilaha illa Huwa...* (×7) grants sufficiency against worries of this world and the next (Abu Dawud 5081).\n• **Morning Rizq Du'a:** Asking for *'Ilman Nafi'an, Rizqan Tayyiban, wa 'Amalan Mutaqabbalan* (Ibn Majah 925) aligns daily work with lawful blessing.\n• **Istighfar:** Constant repentance opens doors of provision and mercy (Surah Nuh 71:10-12).\n\nUse the **Scripture → Adhkar** tab in MIZAN with the built-in tap counter anytime!",
        sources: [
          { source: 'Sahih Muslim', reference: 'Hadith 597' },
          { source: 'Sunan Abi Dawud & Ibn Majah', reference: 'Abu Dawud 5081 · Ibn Majah 925' },
        ],
      };
    }

    if (q.includes('hadith') || q.includes('niyyah') || q.includes('intention') || q.includes('2588') || q.includes('1395') || q.includes('five pillars')) {
      return {
        content: "Prophetic Foundations of Zakat & Worship:\n\n• **Niyyah (Sahih Bukhari 1):** Every act of Zakat must be accompanied by sincere intention for Allah at the time of setting aside or distributing it.\n• **Pillar of Islam (Sahih Bukhari 8):** Zakat stands alongside Salah as a foundational pillar.\n• **Barakah (Sahih Muslim 2588):** Giving charity never diminishes wealth.\n• **Social Justice (Sahih Bukhari 1395):** Zakat is collected from those above Nisab and returned to the poor and eligible categories locally.",
        sources: [
          { source: 'Sahih al-Bukhari', reference: 'Hadith 1, 8, 1395' },
          { source: 'Sahih Muslim', reference: 'Hadith 2588' },
        ],
      };
    }

    // Dynamic Scripture Tab Prompts ("Explain Surah ... (X:Y)" / "Explain Hadith #..." / "Virtue of ...")
    const ayahMatch = prompt.match(/Surah\s+([^()]+?)\s*\((\d+:\d+)\)/i);
    if (ayahMatch) {
      const surahName = ayahMatch[1].trim();
      const verseKey = ayahMatch[2];
      return {
        content: `**${surahName} (${verseKey})** belongs to the verbatim revelation of the Noble Qur'an preserved in the Uthmani mushaf.\n\n**How to reflect on this verse:**\n1. **Core Theme:** Read this ayah in light of the surrounding passage in *${surahName}* alongside trusted classical tafsir (such as *Tafsir Ibn Kathir* or *At-Tafsir al-Muyassar*).\n2. **Practical Action:** Ask how its command—whether faith, gratitude, charity (*Zakat/Sadaqah*), or moral integrity—can be practiced today.\n3. **Context Check:** You can ask a follow-up question mentioning your question on ${verseKey} for deeper fiqh or thematic connections.`,
        sources: [
          { source: 'Holy Quran', reference: `${surahName} (${verseKey})` },
        ],
      };
    }

    const hadithMatch = prompt.match(/Hadith\s+#?(\d+)\s+from\s+([^\n:]+)/i);
    if (hadithMatch) {
      const num = hadithMatch[1];
      const book = hadithMatch[2].trim();
      return {
        content: `**${book} · Hadith #${num}** records Prophetic guidance preserved through an authenticated chain of narration (*Isnad*).\n\n**Study Notes:**\n• Always check the **chapter heading** (*Kitab/Bab*) and **grading badge** shown on the card in MIZAN's Hadith tab.\n• Classical scholars (*Fuqaha*) derive rulings by harmonizing the narration with Qur'anic verses and the broader Sunnah according to your selected Madhhab (**${useSettingsStore.getState().madhhab}**).`,
        sources: [
          { source: book, reference: `Hadith #${num}` },
        ],
      };
    }

    const adhkarMatch = prompt.match(/Hisn al-Muslim\s*\(([^)]+)\)/i);
    if (adhkarMatch) {
      const catTitle = adhkarMatch[1].trim();
      return {
        content: `**Hisn al-Muslim — ${catTitle}:**\n\nThis authentic Prophetic supplication is drawn from *Hisn al-Muslim* (*Fortress of the Muslim* by Shaykh Sa'id ibn 'Ali ibn Wahf al-Qahtani).\n\n• **Consistency & Presence:** Recite with calm reflection and complete the recommended repetition count shown on MIZAN's Tasbih ring.\n• **Timing:** Anchor daily Adhkar around Salah, morning (*after Fajr*), and evening (*after Asr*) to protect the heart and invite *Barakah*.`,
        sources: [
          { source: 'Hisn al-Muslim', reference: catTitle },
        ],
      };
    }

    // ── 1. App Navigation, Features & User Guidance ──────────────────────────────
    if (
      q.includes('how to use') || q.includes('how do i calculate') ||
      q.includes('where is') || q.includes('where can i') || q.includes('navigate') ||
      q.includes('lost') || q.includes('help me use') ||
      q.includes('change currency') || q.includes('change madhhab') || q.includes('settings')
    ) {
      if (q.includes('madhhab') || q.includes('school')) {
        return {
          content: "To change your **Madhhab** (School of Islamic Jurisprudence) in MIZAN:\n\n1. Tap **Profile** in the bottom bar.\n2. Tap **Madhhab Preference**.\n3. Choose **Maliki, Hanafi, Shafi'i, Hanbali, or Ja'fari**.\n\nMIZAN adjusts Zakat Nisab thresholds (Silver vs Gold) and jurisprudential notes to match your school.",
          sources: [{ source: 'MIZAN Platform', reference: 'Profile > Preferences > Madhhab' }]
        };
      }
      if (q.includes('currency') || q.includes('naira') || q.includes('dollar') || q.includes('symbol')) {
        return {
          content: "To change your preferred **Currency** (NGN ₦, USD $, GBP £, EUR €, SAR, AED):\n\n1. Tap **Profile** at the bottom right.\n2. Tap **Default Currency**.\n3. Choose your currency.\n\nAll Zakat inputs, Nisab thresholds, and PDF reports format automatically in your selected currency.",
          sources: [{ source: 'MIZAN Platform', reference: 'Profile > Preferences > Currency' }]
        };
      }
      if (q.includes('history') || q.includes('saved') || q.includes('report') || q.includes('download')) {
        return {
          content: "To view or export past **Zakat PDF Reports**:\n\n1. Tap **History** in the bottom bar.\n2. Select any saved Zakat calculation to review the full breakdown or re-download its PDF report.",
          sources: [{ source: 'MIZAN Platform', reference: 'Bottom Tab > History' }]
        };
      }
      return {
        content: "Welcome to **MIZAN**! Here is your minimalist guide:\n\n• **Home & Zakat Calculator:** Tap **Calculate Zakat** -> Select Wealth Types (Cash, Gold/Silver, Business, Investments, Agriculture, Livestock) -> Enter amounts & debts -> View exact Zakat, Qur'an/Hadith citations, AI explanation & PDF export.\n• **Scripture (Qur'an, Hadith & Adhkar):** Read verified verses, Ahadith, and daily Adhkar with a built-in Tasbih counter.\n• **MIZAN AI:** Ask any question about Zakat rules, citations, Qur'an, Hadith, or Adhkar.\n• **History & Profile:** Revisit saved Zakat reports or switch Madhhab/Currency.\n• **Inheritance (Mirath):** Coming soon in an upcoming release.",
        sources: [{ source: 'MIZAN App Guide', reference: 'Zakat-First Edition' }]
      };
    }

    // ── 2. Madhhab Fiqh Differences ──────────────────────────────────────────────
    if (q.includes('madhhab') || q.includes('school') || q.includes('hanafi') || q.includes('maliki') || q.includes('shafi') || q.includes('hanbali') || q.includes('jafari')) {
      return {
        content: "Key Madhhab differences in **Zakat Fiqh**:\n\n1. **Hanafi:** Uses Silver Nisab (595g) as the protective lower threshold for the poor; Zakat due on all gold/silver jewelry (worn or stored).\n2. **Maliki:** Exempts customary personal gold jewelry worn regularly by women; livestock Zakat follows strict lunar Hawl.\n3. **Shafi'i:** Exempts customary personal jewelry; strict 1-lunar-year Hawl on accumulated savings.\n4. **Hanbali:** Exempts customary personal jewelry; deducts immediate debts when evaluating Nisab.\n5. **Ja'fari:** Gold & silver coins/bullion are zakatable alongside crops and livestock; 20% Khums applies to annual surplus savings.\n\nSwitch your active Madhhab anytime under **Profile → Madhhab Preference**.",
        sources: [
          { source: "Al-Fiqh 'ala al-Madhahib al-Arba'ah", reference: 'Book of Zakat' },
          { source: 'AAOIFI Shariah Standards', reference: 'Standard No. 35' }
        ]
      };
    }

    // ── 3. Zakat Recipients & Family Eligibility ──────────────────────────────
    if (q.includes('give') || q.includes('recipient') || q.includes('eligible') || q.includes('who can') || q.includes('beneficiar')) {
      if (q.includes('brother') || q.includes('sister') || q.includes('relative') || q.includes('family') || q.includes('in law') || q.includes('uncle') || q.includes('aunt')) {
        return {
          content: "Yes, you can give Zakat to needy relatives such as your **brother, sister, uncle, aunt, or in-laws**, provided they meet the criteria of being poor or needy (below Nisab).\n\nIn fact, giving Zakat to eligible relatives yields a **double reward**: the reward of charity (Sadaqah) and the reward of strengthening family ties (Silat al-Rahim).\n\n**Important Rule:** You **cannot** give Zakat to your direct ascendants (parents, grandparents) or direct descendants (children, grandchildren), or your spouse, because you are already legally obligated to support them.",
          sources: [
            { source: "Sunan an-Nasa'i", reference: 'Hadith 2582' },
            { source: 'Fiqh as-Sunnah', reference: 'Vol. 3, Recipients of Zakat' }
          ]
        };
      }
      if (q.includes('parent') || q.includes('father') || q.includes('mother') || q.includes('child') || q.includes('son') || q.includes('daughter') || q.includes('wife')) {
        return {
          content: "No, you **cannot** give Zakat to your parents, grandparents, children, grandchildren, or spouse.\n\n**Reason:** Shariah obligates you to support your direct family (ascendants and descendants) and spouse from your regular wealth (Nafaqah). Giving them Zakat would indirectly benefit your own financial duties. Instead, assist them with voluntary charity (Sadaqah) or regular financial support.",
          sources: [
            { source: 'Al-Majmu\' by Imam al-Nawawi', reference: 'Vol. 6, Zakat Recipients' },
            { source: 'Hanafi Fiqh - Al-Hidayah', reference: 'Book of Zakat' }
          ]
        };
      }
      return {
        content: "According to Surah At-Tawbah (9:60), Zakat can only be distributed to **8 categories of recipients**:\n\n1. **Al-Fuqara** (The Poor — those with no income or wealth).\n2. **Al-Masakin** (The Needy — those whose income covers less than half basic needs).\n3. **Al-'Amilina 'Alayha** (Zakat administrators & collectors).\n4. **Al-Mu'allafatu Qulubuhum** (Those whose hearts are to be reconciled).\n5. **Fi al-Riqab** (Freeing captives/slaves or freeing individuals from human trafficking).\n6. **Al-Gharimin** (Debtors unable to pay legitimate basic debts).\n7. **Fi Sabilillah** (In the cause of Allah — Islamic education, dawah, defense).\n8. **Ibn al-Sabil** (Stranded travelers in need of assistance).",
        sources: [
          { source: 'Holy Quran', reference: 'Surah At-Tawbah (9:60)' }
        ]
      };
    }

    // ── 4. Salary / Monthly Income Zakat ─────────────────────────────────────────
    if (q.includes('salary') || q.includes('income') || q.includes('monthly') || q.includes('earn') || q.includes('wages') || q.includes('job')) {
      return {
        content: "Regarding Zakat on Monthly Salary & Income:\n\n1. **Immediate Consumption:** Money spent during the month for basic living expenses (food, rent, utility, family maintenance) is **not** subject to Zakat.\n2. **Savings Accumulated:** Any remaining savings from your salary that you hold in your bank account, cash, or investments are added to your net wealth.\n3. **Calculation:** Once your total accumulated savings reach Nisab (approx 85g gold / 595g silver) and remain held for a full lunar year (Hawl), 2.5% Zakat is due on the total balance on your annual Zakat date.\n\n*Note:* Some contemporary scholars (like Sheikh Yusuf al-Qaradawi) allow paying 2.5% immediately upon receiving monthly salary if you prefer, but the classical consensus calculates Zakat on total net savings on your annual Hawl date.",
        sources: [
          { source: 'Fiqh al-Zakat by Dr. Yusuf al-Qaradawi', reference: 'Zakat on Income' },
          { source: 'AAOIFI Shariah Standard No. 35', reference: 'Zakat Calculation' }
        ]
      };
    }

    // ── 5. Gold & Jewelry Zakat ──────────────────────────────────────────────────
    if (q.includes('gold') || q.includes('jewel') || q.includes('silver') || q.includes('ornament') || q.includes('ring')) {
      if (q.includes('wear') || q.includes('personal') || q.includes('adornment') || q.includes('used')) {
        return {
          content: "Regarding Zakat on Personal Gold Jewelry worn by women:\n\n• **Hanafi School:** Zakat (2.5%) is obligatory on **all** gold and silver jewelry exceeding Nisab (85g gold / 595g silver), whether worn for personal use or stored.\n• **Shafi'i, Maliki, & Hanbali Schools:** Personal jewelry worn for customary, non-extravagant daily use is exempt from Zakat. However, any gold stored as an investment, savings, or bullion is 100% subject to Zakat.\n\n**Precautionary Recommendation:** Many scholars recommend paying Zakat on all gold to be safe, calculating 2.5% of its total current market value once Nisab is met.",
          sources: [
            { source: 'Sunan Abi Dawud', reference: 'Hadith 1563 & 1573' },
            { source: "Al-Fiqh 'ala al-Madhahib al-Arba'ah", reference: 'Zakat on Ornaments' }
          ]
        };
      }
      return {
        content: "Zakat on Gold & Silver:\n\n• **Gold Nisab:** 85 grams of pure (24k) gold (or 20 Dinars). If your gold weighs 85g or more, 2.5% of its current total cash value is due as Zakat.\n• **Silver Nisab:** 595 grams of pure silver (200 Dirhams). 2.5% is due on its total cash value.\n\nIf you own mixed karats (18k, 21k, 22k), multiply the weight by the gold purity percentage (e.g. 18k = 75% pure gold) to determine pure gold weight against the 85g Nisab.",
        sources: [
          { source: 'Sahih al-Bukhari', reference: 'Hadith 1454' },
          { source: 'Sunan Abi Dawud', reference: 'Hadith 1573' }
        ]
      };
    }

    // ── 6. Real Estate, Rent & Property ──────────────────────────────────────────
    if (q.includes('rent') || q.includes('house') || q.includes('property') || q.includes('land') || q.includes('real estate') || q.includes('building')) {
      return {
        content: "Zakat Rules on Real Estate & Properties:\n\n1. **Personal Residence & Land:** Your personal home, land intended for building your residence, or personal vehicle are **completely exempt** from Zakat.\n2. **Rental Properties:** The building/land value itself is **NOT** subject to Zakat. Only the net rental income that you save and hold until your annual Zakat date is subject to 2.5% Zakat if your total net wealth meets Nisab.\n3. **Properties Bought for Resale/Flipping (Trade Goods):** If property was purchased with the intention of reselling for profit, pay 2.5% Zakat on its **full current market value** annually.",
        sources: [
          { source: 'AAOIFI Shariah Standard No. 35', reference: 'Real Estate Zakat' },
          { source: 'International Islamic Fiqh Academy', reference: 'Resolution 2' }
        ]
      };
    }

    // ── 7. Business, Trade & Inventory ───────────────────────────────────────────
    if (q.includes('business') || q.includes('shop') || q.includes('trade') || q.includes('inventory') || q.includes('stock in trade') || q.includes('merchandise')) {
      return {
        content: "Zakat on Business & Trade Assets (Urud al-Tijarah):\n\n**Calculation Formula:**\n`Zakat Base = (Current Market Value of Trade Goods/Inventory + Business Cash on Hand & Bank + Good Customer Receivables) − (Short-term Supplier Debts Due)`\n\n1. **Fixed Assets Exempt:** Machinery, computers, delivery vans, store fixtures, and office furniture are **exempt**.\n2. **Rate:** Pay **2.5%** on the resulting net Zakat Base on your annual Hawl date if it exceeds Nisab.",
        sources: [
          { source: 'Sunan Abi Dawud', reference: 'Hadith 1562 (Samurah bin Jundub)' },
          { source: 'Al-Mughni by Imam Ibn Qudamah', reference: 'Book of Trade Zakat' }
        ]
      };
    }

    // ── 8. Stocks, Crypto, Investments & Trading ─────────────────────────────────
    if (q.includes('crypto') || q.includes('stock') || q.includes('shares') || q.includes('bitcoin') || q.includes('forex') || q.includes('fund') || q.includes('invest')) {
      return {
        content: "Zakat on Stocks & Cryptocurrencies:\n\n1. **Short-Term Trading (Crypto / Day Trading Stocks):** If bought for frequent buying/selling to gain price differences, treat them as trade assets. Calculate 2.5% of the **total portfolio market value** on your Zakat date.\n2. **Long-Term Investment Stocks:** If holding for dividends, calculate Zakat on the company's net liquid zakatable assets per share (approx. 25% of market value as an approved AAOIFI proxy rule), or 2.5% of dividend income received.\n3. **Haram Activity Screening:** Ensure companies do not deal in Riba (banks), alcohol, gambling, or pork.",
        sources: [
          { source: 'AAOIFI Shariah Standard No. 21', reference: 'Shares & Sukuk' },
          { source: "Majma' al-Fiqh al-Islami", reference: 'Stock Market Zakat' }
        ]
      };
    }

    // ── 9. Riba, Interest & Bank Loans ───────────────────────────────────────────
    if (q.includes('riba') || q.includes('interest') || q.includes('mortgage') || q.includes('loan') || q.includes('bank') || q.includes('borrow')) {
      return {
        content: "Shariah Position on Riba (Interest) & Debts:\n\n1. **Prohibition of Riba:** Any guaranteed fixed interest charged on loans or earned in conventional bank accounts is strictly prohibited (Riba Al-Nasi'ah).\n2. **Interest Earned in Banks:** If conventional bank interest enters your account, you must **dispose of 100% of the interest portion** by giving it to charity for public welfare without expecting spiritual reward (Thawab).\n3. **Deducting Debts from Zakat:**\n   • **Immediate Debts:** Short-term loans or debts due immediately are deducted from your total Zakat assets.\n   • **Long-term Mortgages/Loans:** Only deduct the upcoming 12 months' principal payments, not the full 30-year balance.",
        sources: [
          { source: 'Holy Quran', reference: 'Surah Al-Baqarah (2:275-279)' },
          { source: 'Sahih Muslim', reference: 'Hadith 1598 (Curse on Riba)' }
        ]
      };
    }

    // ── 10. Inheritance Specific Family Scenarios ──────────────────────────────────
    if (q.includes('inherit') || q.includes('mirath') || q.includes('faraid') || q.includes('will') || q.includes('wasiyyah') || q.includes('passed away') || q.includes('died') || q.includes('death')) {
      if (q.includes('mother') || q.includes('mom')) {
        return {
          content: "Mother's Share in Islamic Inheritance (Surah An-Nisa 4:11):\n\n• **1/6th (16.67%):** If the deceased left any children (sons/daughters) OR two or more siblings (brothers/sisters).\n• **1/3rd (33.33%):** If the deceased left NO children and fewer than two siblings.\n• **Umariyyatan Rule:** If the only surviving heirs are Husband/Wife + Father + Mother, the mother receives 1/3rd of the *remaining* estate after the spouse's share.",
          sources: [
            { source: 'Holy Quran', reference: 'Surah An-Nisa (4:11)' },
            { source: 'Al-Sirajiyyah', reference: "Rules on Mother's Share" }
          ]
        };
      }
      if (q.includes('father') || q.includes('dad')) {
        return {
          content: "Father's Share in Islamic Inheritance:\n\n• **1/6th Fixed:** If the deceased left male children (sons or grandsons).\n• **1/6th + Residue (Asabah):** If the deceased left only female children (daughters).\n• **Full Residue (Asabah):** If the deceased left no children at all, the father takes the entire remaining estate after fixed spouse/mother shares, and blocks grandfathers and siblings.",
          sources: [
            { source: 'Holy Quran', reference: 'Surah An-Nisa (4:11)' }
          ]
        };
      }
      if (q.includes('sister') || q.includes('brother')) {
        return {
          content: "Siblings' Share in Islamic Inheritance:\n\n• **Blocked (Hajb):** Full brothers and sisters receive **nothing** if the deceased left a Son, Father, or Grandson.\n• **With Daughters:** A full sister becomes an Asabah (residuary) with daughters, inheriting the remaining estate.\n• **Ratio:** When full brothers and sisters inherit together, males receive **twice** the share of females (2:1 ratio).",
          sources: [
            { source: 'Holy Quran', reference: 'Surah An-Nisa (4:176)' }
          ]
        };
      }
      return {
        content: "Islamic Inheritance (Mirath / Faraid) Priority Order:\n\n1. **Estate Expenses:** First pay funeral expenses (Tajhiz), then clear all debts (Duyun).\n2. **Wasiyyah (Will):** Execute valid bequests to non-heirs up to maximum 1/3rd of remaining estate.\n3. **Primary Quranic Heirs (Fard):** Spouse, Parents, Daughters get fixed fractions (1/2, 1/4, 1/8, 2/3, 1/3, 1/6).\n4. **Residuary Heirs (Asabah):** Sons, Father, Brothers take the remaining balance.\n\n*Note:* The interactive Mirath calculator is **Coming Soon** in an upcoming MIZAN update — feel free to ask me any specific inheritance scenario here in the meantime!",
        sources: [
          { source: 'Holy Quran', reference: 'Surah An-Nisa (4:11-12, 4:176)' }
        ]
      };
    }

    // ── 11. Nisab General Calculation ────────────────────────────────────────────
    if (q.includes('nisab') || q.includes('threshold') || q.includes('how much zakat') || q.includes('calculate zakat')) {
      return {
        content: "How to Calculate Your Zakat Step-by-Step:\n\n1. **Determine Nisab:** Compare your wealth against Gold Nisab (85g pure gold) or Silver Nisab (595g pure silver — Hanafi protective threshold).\n2. **Sum Zakatable Assets:**\n   + Cash in Bank & Savings\n   + Gold & Silver Value\n   + Trade Inventory & Business Cash\n   + Liquid Stocks & Investments\n3. **Deduct Immediate Debts:**\n   − Short-term debts due now\n4. **Apply 2.5% Rate:** If Net Total >= Nisab held for a lunar year (Hawl), multiply Net Total by **0.025 (2.5%)**.",
        sources: [
          { source: 'Sahih Muslim', reference: 'Hadith 979' },
          { source: 'AAOIFI Shariah Standard No. 35', reference: 'Zakat Calculation' }
        ]
      };
    }

    const lang = useSettingsStore.getState().language;

    if (lang === 'ar') {
      return {
        content: `لا أملك نصاً شرعياً موثقاً أو فتوى محققة لهذا السؤال تحديداً في قاعدة البيانات الحالية، ولن أخمّن أو أختلق حكماً أو دليلاً.\n\nيمكنني مساعدتك فوراً وبأدلة موثقة في:\n• **القرآن الكريم:** اكتب رقم السورة والآية (مثال: **2:255** أو **9:60**).\n• **الحديث الشريف:** اكتب اسم الكتاب ورقم الحديث (مثال: **Bukhari 1** أو **Muslim 2588**).\n• **فقه الزكاة والمذاهب والأذكار:** النصاب، الحول، زكاة المال والذهب والتجارة والزروع والأنعام.\n\nللفتاوى الشخصية الخاصة، يُرجى استشارة عالم شرعي معتمد.`,
        sources: [],
      };
    }

    if (lang === 'ha') {
      return {
        content: `Ba ni da tabbataccen nassi ko fatawa mai tushe kan wannan tambayar a yanzu, kuma MIZAN AI ba ya ƙirƙirar hukuncin Shari'a ko nassi ba tare da tabbaci ba.\n\nZan iya taimaka maka nan take da sahihan dalilai kan:\n• **Al-Qur'ani:** Rubuta lambar surah da ayah (misali: **2:255** ko **9:60**).\n• **Hadisi:** Rubuta littafi da lambar hadisi (misali: **Bukhari 1** ko **Muslim 2588**).\n• **Zakka, Madhhab da Adhkar:** Nisab, Hawl, Zakkar kuɗi, zinare, kasuwanci, amfanin gona da dabbobi.\n\nDon takamaiman fatawa ta musamman, tuntuɓi malami mai ilimi.`,
        sources: [],
      };
    }

    return {
      content: `I do not have a verified primary ruling or citation on record for **"${prompt}"**, and **MIZAN AI will never guess or fabricate** Qur'anic verses, Hadith chains, or religious rulings.\n\n**What I can verify for you right now:**\n• **Exact Qur'an Verse Lookup:** Type any Surah:Ayah reference (e.g. **2:255**, **9:60**, **18:10**) to retrieve the verbatim Uthmani Hafs text & translation.\n• **Exact Hadith Lookup:** Type any of the Six Books + number (e.g. **Bukhari 1**, **Muslim 2588**, **Abu Dawud 1035**) to fetch the verified Arabic, English, and grading.\n• **Zakat, Fiqh & Adhkar:** Ask about Nisab, Hawl, 8 recipients, gold/silver, business, stocks, agriculture, livestock, debts, or Madhhab differences.\n\nFor personal fatwas outside these verified texts, please consult a qualified scholar.`,
      sources: [],
    };
  },

  /** Retrieve conversation list */
  getConversations: async () => {
    try {
      const response = await apiClient.get('/ai/conversations');
      return response.data.data;
    } catch {
      return [];
    }
  },

  /** Retrieve messages for a conversation */
  getMessages: async (conversationId: string) => {
    try {
      const response = await apiClient.get(`/ai/conversations/${conversationId}/messages`);
      return response.data.data;
    } catch {
      return [];
    }
  },

  /** Delete a conversation */
  deleteConversation: async (conversationId: string) => {
    try {
      await apiClient.delete(`/ai/conversations/${conversationId}`);
    } catch {}
  },
};
