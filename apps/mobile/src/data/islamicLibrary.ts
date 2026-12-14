export interface QuranVerseItem {
  id: string;
  surah: string;
  ayah: string;
  topic: string;
  arabic: string;
  translation: string;
  aiPrompt: string;
}

export interface HadithItem {
  id: string;
  title: string;
  collection: string;
  narrator: string;
  arabic: string;
  translation: string;
  aiPrompt: string;
}

export interface AdhkarItem {
  id: string;
  category: 'Morning' | 'Evening' | 'After Prayer' | 'Anytime';
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  targetCount: number;
  source: string;
  aiPrompt: string;
}

export const QURAN_VERSES: QuranVerseItem[] = [
  {
    id: 'q1',
    surah: 'Surah At-Tawbah',
    ayah: '9:103',
    topic: 'Purification Through Zakat',
    arabic: 'خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا وَصَلِّ عَلَيْهِمْ ۖ إِنَّ صَلَاتَكَ سَكَنٌ لَّهُمْ',
    translation:
      'Take, [O, Muhammad], from their wealth a charity by which you purify them and cause them increase, and invoke [Allah’s blessings] upon them. Indeed, your invocations are reassurance for them.',
    aiPrompt: 'Explain Surah At-Tawbah 9:103 and how Zakat purifies and increases wealth.',
  },
  {
    id: 'q2',
    surah: 'Surah At-Tawbah',
    ayah: '9:60',
    topic: 'The 8 Recipients of Zakat',
    arabic: 'إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ وَالْعَامِلِينَ عَلَيْهَا وَالْمُؤَلَّفَةِ قُلُوبُهُمْ وَفِي الرِّقَابِ وَالْغَارِمِينَ وَفِي سَبِيلِ اللَّهِ وَابْنِ السَّبِيلِ',
    translation:
      'Zakah expenditures are only for the poor and for the needy and for those employed to collect [zakah] and for bringing hearts together [for Islam] and for freeing captives and for those in debt and for the cause of Allah and for the [stranded] traveler — an obligation [imposed] by Allah.',
    aiPrompt: 'Explain the eight categories of Zakat recipients in Surah At-Tawbah 9:60.',
  },
  {
    id: 'q3',
    surah: 'Surah Al-Baqarah',
    ayah: '2:267',
    topic: 'Giving From Pure Earnings',
    arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا أَنفِقُوا مِن طَيِّبَاتِ مَا كَسَبْتُمْ وَمِمَّا أَخْرَجْنَا لَكُم مِّنَ الْأَرْضِ',
    translation:
      'O you who have believed, spend from the good things which you have earned and from that which We have produced for you from the earth.',
    aiPrompt: 'Explain Surah Al-Baqarah 2:267 regarding giving Zakat from pure earnings and produce.',
  },
  {
    id: 'q4',
    surah: 'Surah Al-Baqarah',
    ayah: '2:255',
    topic: 'Ayat al-Kursi',
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ',
    translation:
      'Allah — there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth.',
    aiPrompt: 'Explain the meaning and virtues of Ayat al-Kursi (Surah Al-Baqarah 2:255).',
  },
  {
    id: 'q5',
    surah: 'Surah Al-Baqarah',
    ayah: '2:261',
    topic: 'Multiplication of Charity',
    arabic: 'مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنبُلَةٍ مِّائَةُ حَبَّةٍ',
    translation:
      'The example of those who spend their wealth in the way of Allah is like a seed [of grain] which grows seven spikes; in each spike is a hundred grains. And Allah multiplies [His reward] for whom He wills.',
    aiPrompt: 'Explain the parable of charity in Surah Al-Baqarah 2:261.',
  },
];

export const HADITH_COLLECTION: HadithItem[] = [
  {
    id: 'h1',
    title: 'Charity Never Decreases Wealth',
    collection: 'Sahih Muslim 2588',
    narrator: 'Abu Hurayrah (RA)',
    arabic: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا',
    translation:
      'Charity does not decrease wealth, no one forgives except that Allah increases him in honor, and no one humbles himself for the sake of Allah except that Allah raises him in status.',
    aiPrompt: 'Explain Sahih Muslim 2588: "Charity does not decrease wealth" in relation to Zakat.',
  },
  {
    id: 'h2',
    title: 'The Five Pillars of Islam',
    collection: 'Sahih al-Bukhari 8 · Sahih Muslim 16',
    narrator: 'Ibn Umar (RA)',
    arabic: 'بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ: شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلاَةِ، وَإِيتَاءِ الزَّكَاةِ',
    translation:
      'Islam is built upon five: testifying that there is no deity worthy of worship except Allah and that Muhammad is the Messenger of Allah, establishing the prayer, paying the Zakat, making pilgrimage to the House, and fasting Ramadan.',
    aiPrompt: 'Explain the Hadith of the Five Pillars (Sahih Bukhari 8) and the obligation of Zakat.',
  },
  {
    id: 'h3',
    title: 'The 2.5% Rate on Gold & Silver',
    collection: 'Sunan Abi Dawud 1573 · Sahih Bukhari 1454',
    narrator: 'Ali ibn Abi Talib (RA)',
    arabic: 'فِي الرِّقَةِ رُبْعُ الْعُشْرِ',
    translation:
      'On silver (and gold above the Nisab threshold held for a lunar year), its due Zakat is one-fourth of one-tenth (2.5%).',
    aiPrompt: 'Explain the authentic Hadith establishing 2.5% Zakat and Nisab for gold, silver, and cash.',
  },
  {
    id: 'h4',
    title: 'Taken From the Rich, Returned to the Poor',
    collection: 'Sahih al-Bukhari 1395',
    narrator: 'Ibn Abbas (RA)',
    arabic: 'تُؤْخَذُ مِنْ أَغْنِيَائِهِمْ فَتُرَدُّ عَلَى فُقَرَائِهِمْ',
    translation:
      'Inform them that Allah has obligated Zakat upon their wealth, to be taken from the wealthy among them and distributed to the poor among them.',
    aiPrompt: 'Explain Sahih Bukhari 1395 on Zakat distribution within the community.',
  },
  {
    id: 'h5',
    title: 'Actions Are Judged by Intentions',
    collection: 'Sahih al-Bukhari 1 · Sahih Muslim 1907',
    narrator: 'Umar ibn al-Khattab (RA)',
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    translation:
      'Verily actions are by intentions, and for every person is only what he intended.',
    aiPrompt: 'Explain the importance of Niyyah (intention) when paying Zakat.',
  },
];

export const ADHKAR_COLLECTION: AdhkarItem[] = [
  {
    id: 'd1',
    category: 'After Prayer',
    title: 'Tasbih — SubhanAllah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubhanAllah',
    translation: 'Glory be to Allah.',
    targetCount: 33,
    source: 'Sahih Muslim 597',
    aiPrompt: 'Explain the virtue and meaning of SubhanAllah after obligatory prayers.',
  },
  {
    id: 'd2',
    category: 'After Prayer',
    title: 'Tahmid — Alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    translation: 'All praise is due to Allah.',
    targetCount: 33,
    source: 'Sahih Muslim 597',
    aiPrompt: 'Explain the virtue of Alhamdulillah in daily adhkar and gratitude for provision.',
  },
  {
    id: 'd3',
    category: 'After Prayer',
    title: 'Takbir — Allahu Akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    translation: 'Allah is the Greatest.',
    targetCount: 34,
    source: 'Sahih Muslim 597',
    aiPrompt: 'Explain the meaning and reward of reciting SubhanAllah, Alhamdulillah, and Allahu Akbar.',
  },
  {
    id: 'd4',
    category: 'Morning',
    title: 'Morning Trust & Reliance',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    transliteration: 'HasbiyAllahu la ilaha illa Huwa, alayhi tawakkaltu wa Huwa Rabbul-Arshil-Azim',
    translation:
      'Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
    targetCount: 7,
    source: 'Surah At-Tawbah 9:129 · Abu Dawud 5081',
    aiPrompt: 'Explain the morning/evening dhikr HasbiyAllahu la ilaha illa Huwa.',
  },
  {
    id: 'd5',
    category: 'Evening',
    title: 'Seeking Beneficial Knowledge & Pure Provision',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration: "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan",
    translation:
      'O Allah, indeed I ask You for beneficial knowledge, goodly pure provision, and accepted deeds.',
    targetCount: 1,
    source: 'Sunan Ibn Majah 925',
    aiPrompt: 'Explain the supplication for beneficial knowledge, halal provision (Rizq Tayyib), and accepted deeds.',
  },
  {
    id: 'd6',
    category: 'Anytime',
    title: 'Istighfar — Seeking Forgiveness',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha al-Azim wa atubu ilayh',
    translation: 'I seek the forgiveness of Allah the Almighty and repent to Him.',
    targetCount: 100,
    source: 'Sahih al-Bukhari 6307',
    aiPrompt: 'Explain the spiritual and worldly blessings of Istighfar in Quran and Sunnah.',
  },
];
