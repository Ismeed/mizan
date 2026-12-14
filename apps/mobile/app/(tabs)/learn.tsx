import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { MizanIcon, MizanIconName } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import {
  QURAN_VERSES,
  ADHKAR_COLLECTION,
  AdhkarItem,
} from '../../src/data/islamicLibrary';
import {
  scriptureService,
  HADITH_BOOKS,
  toArabicIndicDigits,
  QuranChapter,
  QuranMushafPage,
  QuranVerse,
  HadithBookMeta,
  HadithChapterSummary,
  HadithSectionPayload,
  HadithEntry,
  AdhkarCategory,
} from '../../src/services/scripture.service';

type SectionTab = 'quran' | 'hadith' | 'adhkar';
type QuranMode = 'surahs' | 'zakat';
type AdhkarMode = 'featured' | 'hisn';

const RING_SIZE = 44;
const STROKE_W = 3.5;
const RADIUS = (RING_SIZE - STROKE_W) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface MushafBlock {
  surahId: number;
  surahName: string;
  surahArabic: string;
  startsOnThisPage: boolean;
  showBismillah: boolean;
  verses: QuranVerse[];
}

function groupPageVersesBySurah(verses: QuranVerse[]): MushafBlock[] {
  const blocks: MushafBlock[] = [];
  for (const v of verses) {
    const prev = blocks[blocks.length - 1];
    if (!prev || prev.surahId !== v.chapterId) {
      blocks.push({
        surahId: v.chapterId,
        surahName: v.surahName,
        surahArabic: v.surahArabic,
        startsOnThisPage: v.verseNumber === 1,
        showBismillah: v.verseNumber === 1 && v.chapterId !== 1 && v.chapterId !== 9,
        verses: [v],
      });
    } else {
      prev.verses.push(v);
    }
  }
  return blocks;
}

export default function ScriptureScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const { tab } = useLocalSearchParams<{ tab?: SectionTab }>();
  const [activeTab, setActiveTab] = useState<SectionTab>('quran');
  const [counts, setCounts] = useState<Record<string, number>>({});

  // ── Qur'an State (Surah List -> Full 604-Page Mushaf Reader) ──
  const [quranMode, setQuranMode] = useState<QuranMode>('surahs');
  const [chapters, setChapters] = useState<QuranChapter[]>([]);
  const [chaptersLoading, setChaptersLoading] = useState(false);
  const [chaptersError, setChaptersError] = useState<string | null>(null);
  const [surahQuery, setSurahQuery] = useState('');
  const [activePageNumber, setActivePageNumber] = useState<number | null>(null);
  const [mushafPage, setMushafPage] = useState<QuranMushafPage | null>(null);
  const [pageLoading, setPageLoading] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [pageJumpInput, setPageJumpInput] = useState('');

  // ── Hadith State (Level 1: Top 6 Books -> Level 2: Chapters -> Level 3: Serial Hadiths) ──
  const [selectedBook, setSelectedBook] = useState<HadithBookMeta | null>(null);
  const [bookChapters, setBookChapters] = useState<HadithChapterSummary[]>([]);
  const [chaptersMetaLoading, setChaptersMetaLoading] = useState(false);
  const [chaptersMetaError, setChaptersMetaError] = useState<string | null>(null);
  const [chapterQuery, setChapterQuery] = useState('');
  const [selectedHadithChapter, setSelectedHadithChapter] = useState<HadithChapterSummary | null>(null);
  const [hadithPayload, setHadithPayload] = useState<HadithSectionPayload | null>(null);
  const [hadithLoading, setHadithLoading] = useState(false);
  const [hadithError, setHadithError] = useState<string | null>(null);
  const [hadithLookupInput, setHadithLookupInput] = useState('');
  const [singleHadithResult, setSingleHadithResult] = useState<(HadithEntry & { bookName: string }) | null>(null);

  // ── Adhkar State (Compact Title Directory -> Click to Open) ──
  const [adhkarMode, setAdhkarMode] = useState<AdhkarMode>('featured');
  const [selectedFeaturedDhikr, setSelectedFeaturedDhikr] = useState<AdhkarItem | null>(null);
  const [adhkarCategories, setAdhkarCategories] = useState<AdhkarCategory[]>([]);
  const [adhkarLoading, setAdhkarLoading] = useState(false);
  const [adhkarError, setAdhkarError] = useState<string | null>(null);
  const [adhkarQuery, setAdhkarQuery] = useState('');
  const [selectedHisnCategory, setSelectedHisnCategory] = useState<AdhkarCategory | null>(null);

  useEffect(() => {
    if (tab === 'quran' || tab === 'hadith' || tab === 'adhkar') {
      setActiveTab(tab);
    }
  }, [tab]);

  // ── Load 114 Surahs ──
  const loadChapters = async () => {
    setChaptersLoading(true);
    setChaptersError(null);
    try {
      const list = await scriptureService.getQuranChapters();
      setChapters(list);
    } catch (err: any) {
      setChaptersError(err?.message || 'Unable to load Surahs right now.');
    } finally {
      setChaptersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'quran' && quranMode === 'surahs' && chapters.length === 0 && !chaptersLoading) {
      loadChapters();
    }
  }, [activeTab, quranMode]);

  const openMushafPage = async (pageNum: number) => {
    const safePage = Math.max(1, Math.min(604, pageNum));
    setActivePageNumber(safePage);
    setPageError(null);
    setPageLoading(true);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    try {
      const data = await scriptureService.getQuranMushafPage(safePage);
      setMushafPage(data);
    } catch (err: any) {
      setPageError(err?.message || `Unable to load Mushaf page ${safePage}.`);
    } finally {
      setPageLoading(false);
    }
  };

  const handlePageJump = () => {
    const num = Number(pageJumpInput.trim());
    if (Number.isInteger(num) && num >= 1 && num <= 604) {
      setPageJumpInput('');
      openMushafPage(num);
    }
  };

  // ── Load Hadith Chapters Inside Selected Book ──
  const openHadithBook = async (book: HadithBookMeta) => {
    setSelectedBook(book);
    setSelectedHadithChapter(null);
    setHadithPayload(null);
    setSingleHadithResult(null);
    setHadithLookupInput('');
    setChapterQuery('');
    setChaptersMetaError(null);
    setChaptersMetaLoading(true);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    try {
      const list = await scriptureService.getHadithBookChapters(book.id);
      setBookChapters(list);
    } catch (err: any) {
      setChaptersMetaError(err?.message || `Unable to load chapters for ${book.name}.`);
    } finally {
      setChaptersMetaLoading(false);
    }
  };

  const openHadithChapter = async (chapter: HadithChapterSummary) => {
    if (!selectedBook) return;
    setSelectedHadithChapter(chapter);
    setSingleHadithResult(null);
    setHadithError(null);
    setHadithLoading(true);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    try {
      const payload = await scriptureService.getHadithSection(selectedBook.id, chapter.number);
      setHadithPayload(payload);
    } catch (err: any) {
      setHadithError(err?.message || 'Unable to load chapter narrations.');
    } finally {
      setHadithLoading(false);
    }
  };

  const handleHadithNumberLookup = async () => {
    if (!selectedBook) return;
    const num = Number(hadithLookupInput.trim());
    if (!Number.isInteger(num) || num < 1) return;
    setHadithLoading(true);
    setHadithError(null);
    try {
      const res = await scriptureService.getHadithByNumber(selectedBook.id, num);
      setSingleHadithResult(res);
      setSelectedHadithChapter({ number: 0, title: `Direct Lookup · #${num}` });
    } catch (err: any) {
      setHadithError(err?.message || `Hadith #${num} not found in ${selectedBook.name}.`);
    } finally {
      setHadithLoading(false);
    }
  };

  // ── Load 132 Hisn al-Muslim Categories ──
  const loadAdhkarAll = async () => {
    setAdhkarLoading(true);
    setAdhkarError(null);
    try {
      const list = await scriptureService.getAdhkarCategories();
      setAdhkarCategories(list);
    } catch (err: any) {
      setAdhkarError(err?.message || 'Unable to load Hisn al-Muslim library.');
    } finally {
      setAdhkarLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'adhkar' && adhkarMode === 'hisn' && adhkarCategories.length === 0 && !adhkarLoading) {
      loadAdhkarAll();
    }
  }, [activeTab, adhkarMode]);

  const filteredChapters = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) =>
        String(c.id) === q ||
        c.nameSimple.toLowerCase().includes(q) ||
        c.translatedName.toLowerCase().includes(q) ||
        c.nameArabic.includes(q)
    );
  }, [chapters, surahQuery]);

  const filteredBookChapters = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    if (!q) return bookChapters;
    return bookChapters.filter(
      (c) => String(c.number) === q || c.title.toLowerCase().includes(q)
    );
  }, [bookChapters, chapterQuery]);

  const filteredAdhkarCats = useMemo(() => {
    const q = adhkarQuery.trim().toLowerCase();
    if (!q) return adhkarCategories;
    return adhkarCategories.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.arabicTitle.includes(q) ||
        String(c.id) === q
    );
  }, [adhkarCategories, adhkarQuery]);

  const mushafBlocks = useMemo(
    () => (mushafPage ? groupPageVersesBySurah(mushafPage.verses) : []),
    [mushafPage]
  );

  const askAI = (message: string) => {
    router.push({
      pathname: '/(tabs)/ai-assistant',
      params: { message },
    } as any);
  };

  const incrementDhikr = (id: string, target: number) => {
    setCounts((prev) => {
      const current = prev[id] ?? 0;
      const next = current >= target ? target : current + 1;
      return { ...prev, [id]: next };
    });
  };

  const resetDhikr = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const renderTasbihRow = (id: string, targetCount: number) => {
    const current = counts[id] ?? 0;
    const completed = current >= targetCount;
    const ratio = Math.min(1, current / Math.max(1, targetCount));
    const dashOffset = CIRCUMFERENCE * (1 - ratio);

    return (
      <View style={styles.tasbihRow}>
        <TouchableOpacity
          style={[styles.tasbihBtn, completed && styles.tasbihBtnDone]}
          onPress={() => incrementDhikr(id, targetCount)}
          activeOpacity={0.8}
        >
          <View style={styles.ringWrap}>
            <Svg width={RING_SIZE} height={RING_SIZE}>
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke={completed ? 'rgba(255,255,255,0.28)' : colors.border}
                strokeWidth={STROKE_W}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke={completed ? colors.secondaryLight : colors.secondary}
                strokeWidth={STROKE_W}
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                fill="none"
              />
            </Svg>
            <View style={styles.ringCenterIcon}>
              <MizanIcon
                name={completed ? 'check' : 'tasbih'}
                size={16}
                color={completed ? colors.white : colors.primary}
                accentColor={colors.secondary}
              />
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={[styles.tasbihText, completed && styles.tasbihTextDone]}>
              {completed ? 'Completed Alhamdulillah' : 'Tap to Count Dhikr'}
            </Text>
            <Text style={[styles.tasbihCountSub, completed && styles.tasbihCountSubDone]}>
              {current} / {targetCount} recitations
            </Text>
          </View>
        </TouchableOpacity>

        {current > 0 && (
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => resetDhikr(id)}
            accessibilityLabel="Reset counter"
          >
            <MizanIcon name="refresh" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeScreen edges={['top', 'left', 'right']}>
      <Header title="Scripture & Adhkar" showBack={false} />

      {/* Crisp Elevated Pill Segment Switcher */}
      <View style={styles.segmentWrap}>
        {(
          [
            { id: 'quran', label: "Qur'an", icon: 'quran' as MizanIconName },
            { id: 'hadith', label: 'Hadith', icon: 'hadith' as MizanIconName },
            { id: 'adhkar', label: 'Adhkar', icon: 'adhkar' as MizanIconName },
          ] as const
        ).map((item) => {
          const active = activeTab === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              onPress={() => setActiveTab(item.id)}
              activeOpacity={0.8}
            >
              <MizanIcon
                name={item.icon}
                size={16}
                color={active ? colors.white : colors.textMuted}
                accentColor={active ? colors.secondaryLight : colors.secondary}
                duotone={active}
              />
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ════════════════════ QUR'AN (MUSHAF PAGES 1–604) ════════════════════ */}
        {activeTab === 'quran' && (
          <>
            <View style={styles.subChipRow}>
              <TouchableOpacity
                style={[styles.subChip, quranMode === 'surahs' && styles.subChipActive]}
                onPress={() => setQuranMode('surahs')}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, quranMode === 'surahs' && styles.subChipTextActive]}>
                  Mushaf (604 Pages)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.subChip, quranMode === 'zakat' && styles.subChipActive]}
                onPress={() => {
                  setQuranMode('zakat');
                  setActivePageNumber(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, quranMode === 'zakat' && styles.subChipTextActive]}>
                  Zakat Verses
                </Text>
              </TouchableOpacity>
            </View>

            {quranMode === 'zakat' &&
              QURAN_VERSES.map((verse) => (
                <View key={verse.id} style={styles.card}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.pill}>
                      <Text style={styles.pillText}>
                        {verse.surah} · {verse.ayah}
                      </Text>
                    </View>
                    <Text style={styles.topicText}>{verse.topic}</Text>
                  </View>

                  <View style={styles.arabicBox}>
                    <Text style={styles.arabicText}>{verse.arabic}</Text>
                  </View>

                  <Text style={styles.translationText}>{verse.translation}</Text>

                  <TouchableOpacity
                    style={styles.aiLinkBtn}
                    onPress={() => askAI(verse.aiPrompt)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                    <Text style={styles.aiLinkText}>Explain with MIZAN AI</Text>
                    <MizanIcon name="arrow-right" size={14} color={colors.secondaryLight} />
                  </TouchableOpacity>
                </View>
              ))}

            {quranMode === 'surahs' && activePageNumber === null && (
              <>
                <View style={styles.searchRow}>
                  <View style={[styles.searchBar, { flex: 1 }]}>
                    <MizanIcon name="search" size={17} color={colors.textMuted} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search 114 Surahs (e.g. Al-Kahf, 18)..."
                      placeholderTextColor={colors.textMuted}
                      value={surahQuery}
                      onChangeText={setSurahQuery}
                    />
                    {surahQuery.length > 0 && (
                      <TouchableOpacity onPress={() => setSurahQuery('')}>
                        <MizanIcon name="close-circle" size={16} color={colors.textMuted} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {/* Quick Mushaf Page Jumper */}
                <View style={styles.pageJumpRow}>
                  <TouchableOpacity
                    style={styles.openMushafBtn}
                    onPress={() => openMushafPage(1)}
                    activeOpacity={0.85}
                  >
                    <MizanIcon name="quran" size={15} color={colors.white} accentColor={colors.secondaryLight} duotone />
                    <Text style={styles.openMushafBtnText}>Open Mushaf · Page 1</Text>
                  </TouchableOpacity>

                  <View style={styles.pageJumpInputWrap}>
                    <TextInput
                      style={styles.pageJumpInput}
                      placeholder="Pg 1–604"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      value={pageJumpInput}
                      onChangeText={setPageJumpInput}
                      onSubmitEditing={handlePageJump}
                      maxLength={3}
                    />
                    <TouchableOpacity style={styles.pageGoBtn} onPress={handlePageJump} activeOpacity={0.8}>
                      <Text style={styles.pageGoBtnText}>Go</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {chaptersLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Loading 114 Surahs…</Text>
                  </View>
                )}

                {chaptersError && !chaptersLoading && (
                  <View style={styles.stateBox}>
                    <Text style={styles.stateError}>{chaptersError}</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={loadChapters}>
                      <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {!chaptersLoading &&
                  filteredChapters.map((ch) => (
                    <TouchableOpacity
                      key={ch.id}
                      style={styles.surahRowCard}
                      onPress={() => openMushafPage(ch.startPage)}
                      activeOpacity={0.82}
                    >
                      <View style={styles.surahBadge}>
                        <Text style={styles.surahBadgeText}>{ch.id}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.surahName}>{ch.nameSimple}</Text>
                        <Text style={styles.surahSub}>
                          {ch.translatedName} · Page {ch.startPage} · {ch.versesCount} Ayahs
                        </Text>
                      </View>
                      <View style={styles.surahRight}>
                        <Text style={styles.surahArabic}>{ch.nameArabic}</Text>
                        <MizanIcon name="chevron-right" size={16} color={colors.textMuted} />
                      </View>
                    </TouchableOpacity>
                  ))}
              </>
            )}

            {/* Full Madinah Mushaf Page Reader */}
            {quranMode === 'surahs' && activePageNumber !== null && (
              <>
                <View style={styles.readerBanner}>
                  <TouchableOpacity
                    style={styles.backPill}
                    onPress={() => setActivePageNumber(null)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="arrow-left" size={15} color={colors.primary} />
                    <Text style={styles.backPillText}>Surahs</Text>
                  </TouchableOpacity>

                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.readerTitle}>
                      Page {activePageNumber} of 604
                    </Text>
                    <Text style={styles.readerSub}>
                      Juz {mushafPage?.juzNumber ?? '—'} · Hafs &apos;an &apos;Asim
                    </Text>
                  </View>

                  <View style={styles.pill}>
                    <Text style={styles.pillText}>
                      {mushafBlocks[0]?.surahName || 'Mushaf'}
                    </Text>
                  </View>
                </View>

                {pageLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Opening Mushaf Page {activePageNumber}…</Text>
                  </View>
                )}

                {pageError && !pageLoading && (
                  <View style={styles.stateBox}>
                    <Text style={styles.stateError}>{pageError}</Text>
                    <TouchableOpacity
                      style={styles.retryBtn}
                      onPress={() => openMushafPage(activePageNumber)}
                    >
                      <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {!pageLoading && mushafPage && (
                  <>
                    {/* Authentic Unbroken Madinah Mushaf Page Card */}
                    <View style={styles.mushafSheet}>
                      <View style={styles.mushafInnerFrame}>
                        {mushafBlocks.map((block, bIdx) => (
                          <View key={`${block.surahId}-${bIdx}`} style={styles.mushafBlock}>
                            {block.startsOnThisPage && (
                              <View style={styles.surahOrnamentBanner}>
                                <Text style={styles.surahOrnamentArabic}>
                                  {block.surahArabic || block.surahName}
                                </Text>
                                <Text style={styles.surahOrnamentEnglish}>
                                  {block.surahName}
                                </Text>
                              </View>
                            )}

                            {block.showBismillah && (
                              <Text style={styles.bismillahText}>
                                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                              </Text>
                            )}

                            <Text style={styles.mushafProse}>
                              {block.verses.map((v, vIdx) => (
                                <React.Fragment key={v.verseKey}>
                                  <Text style={styles.mushafArabicSpan}>{v.arabic} </Text>
                                  <Text style={styles.mushafMarkerSpan}>
                                    ﴿{toArabicIndicDigits(v.verseNumber)}﴾
                                  </Text>
                                  {vIdx < block.verses.length - 1 ? '  ' : ''}
                                </React.Fragment>
                              ))}
                            </Text>
                          </View>
                        ))}
                      </View>

                      <View style={styles.mushafFooter}>
                        <Text style={styles.mushafFooterText}>
                          Page {toArabicIndicDigits(activePageNumber)} · ص {activePageNumber}
                        </Text>
                      </View>
                    </View>

                    {/* Page Turn Navigation */}
                    <View style={styles.pagerBar}>
                      <TouchableOpacity
                        style={[styles.pagerBtn, activePageNumber <= 1 && styles.pagerBtnDisabled]}
                        disabled={activePageNumber <= 1}
                        onPress={() => openMushafPage(activePageNumber - 1)}
                        activeOpacity={0.8}
                      >
                        <MizanIcon name="arrow-left" size={15} color={colors.primary} />
                        <Text style={styles.pagerBtnText}>Prev Page</Text>
                      </TouchableOpacity>

                      <Text style={styles.pagerMiddle}>
                        {activePageNumber} / 604
                      </Text>

                      <TouchableOpacity
                        style={[styles.pagerBtn, activePageNumber >= 604 && styles.pagerBtnDisabled]}
                        disabled={activePageNumber >= 604}
                        onPress={() => openMushafPage(activePageNumber + 1)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.pagerBtnText}>Next Page</Text>
                        <MizanIcon name="arrow-right" size={15} color={colors.primary} />
                      </TouchableOpacity>
                    </View>

                    {/* Translation & MIZAN AI Bar */}
                    <View style={styles.pageActionRow}>
                      <TouchableOpacity
                        style={styles.subChip}
                        onPress={() => setShowTranslation((prev) => !prev)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.subChipText}>
                          {showTranslation ? 'Hide English Translation' : 'Show English Translation'}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.aiLinkBtn}
                        onPress={() =>
                          askAI(
                            `Explain the key themes and guidance in Qur'an Mushaf Page ${activePageNumber} (${mushafBlocks[0]?.surahName || 'Holy Quran'}).`
                          )
                        }
                        activeOpacity={0.8}
                      >
                        <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                        <Text style={styles.aiLinkText}>Explain Page</Text>
                      </TouchableOpacity>
                    </View>

                    {showTranslation && (
                      <View style={styles.card}>
                        <Text style={styles.cardTitle}>
                          English Translation · Page {activePageNumber}
                        </Text>
                        {mushafPage.verses.map((v) => (
                          <View key={v.verseKey} style={styles.translationLine}>
                            <Text style={styles.translationKey}>{v.verseKey}</Text>
                            <Text style={styles.translationBody}>{v.translation}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </>
                )}
              </>
            )}
          </>
        )}

        {/* ════════════════════ HADITH (TOP 6 BOOKS -> SERIAL CHAPTERS -> SERIAL HADITHS) ════════════════════ */}
        {activeTab === 'hadith' && (
          <>
            {/* Level 1: Clean List of Top 6 Authentic Hadith Collections */}
            {!selectedBook && (
              <>
                <View style={styles.sectionIntroCard}>
                  <Text style={styles.sectionIntroTitle}>Kutub al-Sittah · The Six Canonical Collections</Text>
                  <Text style={styles.sectionIntroSub}>
                    Select any collection below to browse books and narrations in strict serial order.
                  </Text>
                </View>

                {HADITH_BOOKS.map((book) => (
                  <TouchableOpacity
                    key={book.id}
                    style={styles.surahRowCard}
                    onPress={() => openHadithBook(book)}
                    activeOpacity={0.82}
                  >
                    <View style={styles.surahBadge}>
                      <Text style={styles.surahBadgeText}>{book.rank}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.surahName}>{book.name}</Text>
                      <Text style={styles.surahSub}>{book.subtitle}</Text>
                    </View>
                    <View style={styles.surahRight}>
                      <Text style={styles.surahArabic}>{book.arabicName}</Text>
                      <MizanIcon name="chevron-right" size={16} color={colors.textMuted} />
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}

            {/* Level 2: Chapters inside Selected Book (Serially 1, 2, 3...) */}
            {selectedBook && !selectedHadithChapter && (
              <>
                <View style={styles.readerBanner}>
                  <TouchableOpacity
                    style={styles.backPill}
                    onPress={() => setSelectedBook(null)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="arrow-left" size={15} color={colors.primary} />
                    <Text style={styles.backPillText}>Collections</Text>
                  </TouchableOpacity>

                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.readerTitle}>{selectedBook.name}</Text>
                    <Text style={styles.readerSub}>{selectedBook.arabicName}</Text>
                  </View>
                </View>

                <View style={styles.searchRow}>
                  <View style={[styles.searchBar, { flex: 1 }]}>
                    <MizanIcon name="search" size={17} color={colors.textMuted} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Filter chapters or jump to Hadith #..."
                      placeholderTextColor={colors.textMuted}
                      value={hadithLookupInput || chapterQuery}
                      onChangeText={(txt) => {
                        if (/^\d+$/.test(txt.trim())) {
                          setHadithLookupInput(txt);
                          setChapterQuery('');
                        } else {
                          setHadithLookupInput('');
                          setChapterQuery(txt);
                        }
                      }}
                      onSubmitEditing={handleHadithNumberLookup}
                      returnKeyType="search"
                    />
                  </View>
                  {/^\d+$/.test(hadithLookupInput.trim()) && (
                    <TouchableOpacity
                      style={styles.lookupBtn}
                      onPress={handleHadithNumberLookup}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.lookupBtnText}>Find #</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {chaptersMetaLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Loading {selectedBook.name} chapters…</Text>
                  </View>
                )}

                {chaptersMetaError && !chaptersMetaLoading && (
                  <View style={styles.stateBox}>
                    <Text style={styles.stateError}>{chaptersMetaError}</Text>
                    <TouchableOpacity
                      style={styles.retryBtn}
                      onPress={() => openHadithBook(selectedBook)}
                    >
                      <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {!chaptersMetaLoading &&
                  filteredBookChapters.map((ch) => (
                    <TouchableOpacity
                      key={ch.number}
                      style={styles.surahRowCard}
                      onPress={() => openHadithChapter(ch)}
                      activeOpacity={0.82}
                    >
                      <View style={styles.surahBadge}>
                        <Text style={styles.surahBadgeText}>{ch.number}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.surahName}>{ch.title}</Text>
                        {ch.hadithStart && ch.hadithEnd && (
                          <Text style={styles.surahSub}>
                            Hadiths #{ch.hadithStart} – #{ch.hadithEnd}
                          </Text>
                        )}
                      </View>
                      <MizanIcon name="chevron-right" size={16} color={colors.textMuted} />
                    </TouchableOpacity>
                  ))}
              </>
            )}

            {/* Level 3: Serial Hadiths inside Selected Chapter */}
            {selectedBook && selectedHadithChapter && (
              <>
                <View style={styles.readerBanner}>
                  <TouchableOpacity
                    style={styles.backPill}
                    onPress={() => {
                      setSelectedHadithChapter(null);
                      setSingleHadithResult(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="arrow-left" size={15} color={colors.primary} />
                    <Text style={styles.backPillText}>Chapters</Text>
                  </TouchableOpacity>

                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.readerTitle} numberOfLines={1}>
                      {selectedHadithChapter.number > 0
                        ? `${selectedHadithChapter.number}. ${selectedHadithChapter.title}`
                        : selectedHadithChapter.title}
                    </Text>
                    <Text style={styles.readerSub}>{selectedBook.name}</Text>
                  </View>
                </View>

                {hadithLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Loading narrations in order…</Text>
                  </View>
                )}

                {hadithError && !hadithLoading && (
                  <View style={styles.stateBox}>
                    <Text style={styles.stateError}>{hadithError}</Text>
                    <TouchableOpacity
                      style={styles.retryBtn}
                      onPress={() => openHadithChapter(selectedHadithChapter)}
                    >
                      <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {!hadithLoading && singleHadithResult && (
                  <View style={styles.card}>
                    <View style={styles.cardTopRow}>
                      <View style={styles.pill}>
                        <Text style={styles.pillText}>
                          {singleHadithResult.bookName} · #{singleHadithResult.hadithNumber}
                        </Text>
                      </View>
                      {singleHadithResult.grades[0] && (
                        <Text style={styles.gradeText}>{singleHadithResult.grades[0].grade}</Text>
                      )}
                    </View>

                    {singleHadithResult.arabic.length > 0 && (
                      <View style={styles.arabicBox}>
                        <Text style={styles.arabicText}>{singleHadithResult.arabic}</Text>
                      </View>
                    )}

                    <Text style={styles.translationText}>{singleHadithResult.english}</Text>

                    <TouchableOpacity
                      style={styles.aiLinkBtn}
                      onPress={() =>
                        askAI(
                          `Explain Hadith #${singleHadithResult.hadithNumber} from ${singleHadithResult.bookName}: "${singleHadithResult.english.slice(0, 260)}"`
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                      <Text style={styles.aiLinkText}>Explain with MIZAN AI</Text>
                      <MizanIcon name="arrow-right" size={14} color={colors.secondaryLight} />
                    </TouchableOpacity>
                  </View>
                )}

                {!hadithLoading &&
                  !singleHadithResult &&
                  hadithPayload?.hadiths.map((h, idx) => {
                    const primaryGrade = h.grades?.[0]?.grade;
                    return (
                      <View key={`${h.hadithNumber}-${idx}`} style={styles.card}>
                        <View style={styles.cardTopRow}>
                          <View style={styles.pill}>
                            <Text style={styles.pillText}>
                              #{h.hadithNumber} · Serial {idx + 1}
                            </Text>
                          </View>
                          <Text style={styles.gradeText}>
                            {primaryGrade || selectedHadithChapter.title}
                          </Text>
                        </View>

                        {h.arabic.length > 0 && (
                          <View style={styles.arabicBox}>
                            <Text style={styles.arabicText}>{h.arabic}</Text>
                          </View>
                        )}

                        <Text style={styles.translationText}>{h.english}</Text>

                        <TouchableOpacity
                          style={styles.aiLinkBtn}
                          onPress={() =>
                            askAI(
                              `Explain Hadith #${h.hadithNumber} from ${selectedBook.name}: "${h.english.slice(0, 260)}"`
                            )
                          }
                          activeOpacity={0.8}
                        >
                          <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                          <Text style={styles.aiLinkText}>Explain with MIZAN AI</Text>
                          <MizanIcon name="arrow-right" size={14} color={colors.secondaryLight} />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
              </>
            )}
          </>
        )}

        {/* ════════════════════ ADHKAR (ORGANIZED TITLE CARDS -> CLICK TO OPEN) ════════════════════ */}
        {activeTab === 'adhkar' && (
          <>
            <View style={styles.subChipRow}>
              <TouchableOpacity
                style={[styles.subChip, adhkarMode === 'featured' && styles.subChipActive]}
                onPress={() => {
                  setAdhkarMode('featured');
                  setSelectedHisnCategory(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, adhkarMode === 'featured' && styles.subChipTextActive]}>
                  Featured Daily
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.subChip, adhkarMode === 'hisn' && styles.subChipActive]}
                onPress={() => {
                  setAdhkarMode('hisn');
                  setSelectedFeaturedDhikr(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, adhkarMode === 'hisn' && styles.subChipTextActive]}>
                  Full Hisn al-Muslim (132)
                </Text>
              </TouchableOpacity>
            </View>

            {/* Featured Daily: Title List */}
            {adhkarMode === 'featured' && !selectedFeaturedDhikr && (
              <>
                {ADHKAR_COLLECTION.map((dhikr, idx) => (
                  <TouchableOpacity
                    key={dhikr.id}
                    style={styles.surahRowCard}
                    onPress={() => {
                      setSelectedFeaturedDhikr(dhikr);
                      scrollRef.current?.scrollTo({ y: 0, animated: false });
                    }}
                    activeOpacity={0.82}
                  >
                    <View style={styles.surahBadge}>
                      <Text style={styles.surahBadgeText}>{idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.surahName}>{dhikr.title}</Text>
                      <Text style={styles.surahSub}>
                        {dhikr.category} · ×{dhikr.targetCount} · {dhikr.source}
                      </Text>
                    </View>
                    <MizanIcon name="chevron-right" size={16} color={colors.textMuted} />
                  </TouchableOpacity>
                ))}
              </>
            )}

            {/* Featured Daily: Focused Reader when clicked */}
            {adhkarMode === 'featured' && selectedFeaturedDhikr && (
              <>
                <View style={styles.readerBanner}>
                  <TouchableOpacity
                    style={styles.backPill}
                    onPress={() => setSelectedFeaturedDhikr(null)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="arrow-left" size={15} color={colors.primary} />
                    <Text style={styles.backPillText}>Featured</Text>
                  </TouchableOpacity>
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.readerTitle} numberOfLines={1}>
                      {selectedFeaturedDhikr.title}
                    </Text>
                    <Text style={styles.readerSub}>{selectedFeaturedDhikr.source}</Text>
                  </View>
                </View>

                <View style={styles.card}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.pill}>
                      <Text style={styles.pillText}>{selectedFeaturedDhikr.category}</Text>
                    </View>
                    <Text style={styles.topicText}>Repeat ×{selectedFeaturedDhikr.targetCount}</Text>
                  </View>

                  <View style={styles.arabicBox}>
                    <Text style={styles.arabicText}>{selectedFeaturedDhikr.arabic}</Text>
                  </View>

                  <Text style={styles.translitText}>{selectedFeaturedDhikr.transliteration}</Text>
                  <Text style={styles.translationText}>{selectedFeaturedDhikr.translation}</Text>

                  {renderTasbihRow(selectedFeaturedDhikr.id, selectedFeaturedDhikr.targetCount)}

                  <TouchableOpacity
                    style={styles.aiLinkBtn}
                    onPress={() => askAI(selectedFeaturedDhikr.aiPrompt)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                    <Text style={styles.aiLinkText}>Virtue &amp; Explanation</Text>
                    <MizanIcon name="arrow-right" size={14} color={colors.secondaryLight} />
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Full Hisn al-Muslim (132): Compact Title Cards */}
            {adhkarMode === 'hisn' && !selectedHisnCategory && (
              <>
                <View style={styles.searchBar}>
                  <MizanIcon name="search" size={17} color={colors.textMuted} />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search 132 chapters (e.g. morning, sleep)..."
                    placeholderTextColor={colors.textMuted}
                    value={adhkarQuery}
                    onChangeText={setAdhkarQuery}
                  />
                  {adhkarQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setAdhkarQuery('')}>
                      <MizanIcon name="close-circle" size={16} color={colors.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>

                {adhkarLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Loading complete Hisn al-Muslim…</Text>
                  </View>
                )}

                {adhkarError && !adhkarLoading && (
                  <View style={styles.stateBox}>
                    <Text style={styles.stateError}>{adhkarError}</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={loadAdhkarAll}>
                      <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {!adhkarLoading &&
                  filteredAdhkarCats.map((cat, idx) => {
                    const cleanTitle = cat.title
                      ? cat.title.charAt(0).toUpperCase() + cat.title.slice(1)
                      : cat.title;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        style={styles.surahRowCard}
                        onPress={() => {
                          setSelectedHisnCategory(cat);
                          scrollRef.current?.scrollTo({ y: 0, animated: false });
                        }}
                        activeOpacity={0.82}
                      >
                        <View style={styles.surahBadge}>
                          <Text style={styles.surahBadgeText}>{idx + 1}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.surahName}>{cleanTitle}</Text>
                          <Text style={styles.surahSub}>
                            {cat.entries.length}{' '}
                            {cat.entries.length === 1 ? 'Supplication' : 'Supplications'}
                            {cat.arabicTitle ? ` · ${cat.arabicTitle}` : ''}
                          </Text>
                        </View>
                        <MizanIcon name="chevron-right" size={16} color={colors.textMuted} />
                      </TouchableOpacity>
                    );
                  })}
              </>
            )}

            {/* Full Hisn al-Muslim: Focused Category Reader when clicked */}
            {adhkarMode === 'hisn' && selectedHisnCategory && (
              <>
                <View style={styles.readerBanner}>
                  <TouchableOpacity
                    style={styles.backPill}
                    onPress={() => setSelectedHisnCategory(null)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="arrow-left" size={15} color={colors.primary} />
                    <Text style={styles.backPillText}>Chapters</Text>
                  </TouchableOpacity>

                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.readerTitle} numberOfLines={1}>
                      {selectedHisnCategory.title}
                    </Text>
                    {selectedHisnCategory.arabicTitle.length > 0 && (
                      <Text style={styles.readerSub}>{selectedHisnCategory.arabicTitle}</Text>
                    )}
                  </View>
                </View>

                {selectedHisnCategory.entries.map((item, idx) => (
                  <View key={item.id} style={styles.card}>
                    <View style={styles.cardTopRow}>
                      <View style={styles.pill}>
                        <Text style={styles.pillText}>
                          Dhikr {idx + 1} of {selectedHisnCategory.entries.length}
                        </Text>
                      </View>
                      <Text style={styles.topicText}>×{item.targetCount}</Text>
                    </View>

                    {item.arabic.length > 0 && (
                      <View style={styles.arabicBox}>
                        <Text style={styles.arabicText}>{item.arabic}</Text>
                      </View>
                    )}

                    <Text style={styles.translationText}>{item.english}</Text>

                    {renderTasbihRow(item.id, item.targetCount)}

                    <TouchableOpacity
                      style={styles.aiLinkBtn}
                      onPress={() =>
                        askAI(
                          `Explain the virtue and meaning of this remembrance from Hisn al-Muslim (${item.categoryTitle}): "${item.english.slice(0, 220)}"`
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                      <Text style={styles.aiLinkText}>Virtue &amp; Explanation</Text>
                      <MizanIcon name="arrow-right" size={14} color={colors.secondaryLight} />
                    </TouchableOpacity>
                  </View>
                ))}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  segmentWrap: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.full,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: borderRadius.full,
  },
  segmentBtnActive: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },
  segmentText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.textMuted,
  },
  segmentTextActive: {
    color: colors.white,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 115,
    gap: spacing.md,
  },

  subChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 2,
  },
  subChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subChipActive: {
    backgroundColor: colors.emeraldTint,
    borderColor: colors.primary,
  },
  subChipText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  subChipTextActive: {
    color: colors.primary,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchInput: {
    flex: 1,
    fontFamily: typography.body,
    fontSize: 13.5,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  lookupBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: borderRadius.lg,
  },
  lookupBtnText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12.5,
    color: colors.white,
  },

  pageJumpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  openMushafBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  openMushafBtnText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12.5,
    color: colors.white,
  },
  pageJumpInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingLeft: 10,
    paddingRight: 4,
    paddingVertical: 4,
    gap: 6,
  },
  pageJumpInput: {
    width: 62,
    fontFamily: typography.bodyMedium,
    fontSize: 12.5,
    color: colors.textPrimary,
    textAlign: 'center',
    paddingVertical: 4,
  },
  pageGoBtn: {
    backgroundColor: colors.goldTint,
    borderWidth: 1,
    borderColor: colors.borderGold,
    borderRadius: borderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pageGoBtnText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    color: colors.goldText,
  },

  sectionIntroCard: {
    backgroundColor: colors.emeraldTint,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary + '25',
  },
  sectionIntroTitle: {
    fontFamily: typography.headingMedium,
    fontSize: 15.5,
    color: colors.primary,
    marginBottom: 2,
  },
  sectionIntroSub: {
    fontFamily: typography.body,
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
  },

  surahRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  surahBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.primary + '30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  surahBadgeText: {
    fontFamily: typography.bodyBold,
    fontSize: 13,
    color: colors.primary,
  },
  surahName: {
    fontFamily: typography.headingMedium,
    fontSize: 15.5,
    color: colors.textPrimary,
  },
  surahSub: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'left',
    marginTop: 2,
  },
  surahRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  surahArabic: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.goldText,
  },

  readerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.emeraldTint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
  },
  backPillText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    color: colors.primary,
  },
  readerTitle: {
    fontFamily: typography.headingMedium,
    fontSize: 15.5,
    color: colors.textPrimary,
  },
  readerSub: {
    fontFamily: typography.body,
    fontSize: 11.5,
    color: colors.textMuted,
  },

  // ── Authentic Madinah Mushaf Sheet ──
  mushafSheet: {
    backgroundColor: colors.cream,
    borderRadius: borderRadius.xl,
    padding: 8,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  mushafInnerFrame: {
    borderWidth: 1,
    borderColor: colors.borderGold,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    backgroundColor: '#FFFDF7',
  },
  mushafBlock: {
    marginBottom: spacing.sm,
  },
  surahOrnamentBanner: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.borderGold,
    borderRadius: borderRadius.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  surahOrnamentArabic: {
    fontFamily: typography.arabicMushaf,
    fontSize: 22,
    color: colors.primary,
    textAlign: 'center',
  },
  surahOrnamentEnglish: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    color: colors.goldText,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  bismillahText: {
    fontFamily: typography.arabicMushaf,
    fontSize: 22,
    lineHeight: 40,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  mushafProse: {
    textAlign: 'justify',
    writingDirection: 'rtl',
    lineHeight: 46,
  },
  mushafArabicSpan: {
    fontFamily: typography.arabicMushaf,
    fontSize: 24,
    color: colors.textPrimary,
  },
  mushafMarkerSpan: {
    fontFamily: typography.arabicMushaf,
    fontSize: 19,
    color: colors.goldText,
  },
  mushafFooter: {
    paddingTop: 8,
    paddingBottom: 2,
    alignItems: 'center',
  },
  mushafFooterText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11.5,
    color: colors.goldText,
  },

  pagerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pagerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.emeraldTint,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: borderRadius.full,
  },
  pagerBtnDisabled: {
    opacity: 0.4,
  },
  pagerBtnText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12.5,
    color: colors.primary,
  },
  pagerMiddle: {
    fontFamily: typography.bodyBold,
    fontSize: 13,
    color: colors.textPrimary,
  },

  pageActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  translationLine: {
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  translationKey: {
    fontFamily: typography.bodyBold,
    fontSize: 11.5,
    color: colors.goldText,
    marginBottom: 2,
  },
  translationBody: {
    fontFamily: typography.body,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.textSecondary,
  },

  stateBox: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stateText: {
    fontFamily: typography.body,
    fontSize: 13.5,
    color: colors.textMuted,
  },
  stateError: {
    fontFamily: typography.bodyMedium,
    fontSize: 13.5,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
  },
  retryBtnText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12.5,
    color: colors.white,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  pill: {
    backgroundColor: colors.goldTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.borderGold,
    flexShrink: 1,
  },
  pillText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    color: colors.goldText,
  },
  topicText: {
    fontFamily: typography.body,
    fontSize: 11.5,
    color: colors.textMuted,
    flexShrink: 1,
    textAlign: 'right',
  },
  gradeText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    color: colors.primary,
    flexShrink: 1,
    textAlign: 'right',
  },
  cardTitle: {
    fontFamily: typography.headingMedium,
    fontSize: 17,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  arabicBox: {
    backgroundColor: colors.cream,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderRightWidth: 3.5,
    borderRightColor: colors.secondary,
    borderWidth: 1,
    borderColor: colors.borderGold,
    marginBottom: spacing.sm,
  },
  arabicText: {
    fontSize: 21,
    lineHeight: 37,
    color: colors.textPrimary,
    textAlign: 'right',
  },
  translitText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13.5,
    color: colors.goldText,
    marginBottom: 4,
  },
  translationText: {
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },

  tasbihRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  tasbihBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  tasbihBtnDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenterIcon: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tasbihText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },
  tasbihTextDone: {
    color: colors.white,
  },
  tasbihCountSub: {
    fontFamily: typography.body,
    fontSize: 11.5,
    color: colors.textMuted,
    marginTop: 1,
  },
  tasbihCountSubDone: {
    color: 'rgba(255,255,255,0.85)',
  },
  resetBtn: {
    width: 48,
    height: 62,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  aiLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  aiLinkText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12.5,
    color: colors.white,
  },
});
