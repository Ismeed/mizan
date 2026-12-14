import React, { useState, useEffect, useMemo } from 'react';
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
  HADITH_COLLECTION,
  ADHKAR_COLLECTION,
} from '../../src/data/islamicLibrary';
import {
  scriptureService,
  HADITH_BOOKS,
  QuranChapter,
  QuranVerse,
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

export default function ScriptureScreen() {
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: SectionTab }>();
  const [activeTab, setActiveTab] = useState<SectionTab>('quran');
  const [counts, setCounts] = useState<Record<string, number>>({});

  // ── Qur'an State (All 114 Surahs + Zakat Key Verses) ──
  const [quranMode, setQuranMode] = useState<QuranMode>('surahs');
  const [chapters, setChapters] = useState<QuranChapter[]>([]);
  const [chaptersLoading, setChaptersLoading] = useState(false);
  const [chaptersError, setChaptersError] = useState<string | null>(null);
  const [surahQuery, setSurahQuery] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<QuranChapter | null>(null);
  const [verses, setVerses] = useState<QuranVerse[]>([]);
  const [versesLoading, setVersesLoading] = useState(false);
  const [versesError, setVersesError] = useState<string | null>(null);

  // ── Hadith State (fawazahmed0/hadith-api@1 + Zakat Core) ──
  const [selectedBookId, setSelectedBookId] = useState<string>('bukhari');
  const [selectedSection, setSelectedSection] = useState<number>(24);
  const [hadithPayload, setHadithPayload] = useState<HadithSectionPayload | null>(null);
  const [hadithLoading, setHadithLoading] = useState(false);
  const [hadithError, setHadithError] = useState<string | null>(null);
  const [hadithSearch, setHadithSearch] = useState('');
  const [singleHadithResult, setSingleHadithResult] = useState<(HadithEntry & { bookName: string }) | null>(null);

  // ── Adhkar State (Featured + 132 Hisn al-Muslim Categories) ──
  const [adhkarMode, setAdhkarMode] = useState<AdhkarMode>('featured');
  const [adhkarCategories, setAdhkarCategories] = useState<AdhkarCategory[]>([]);
  const [adhkarLoading, setAdhkarLoading] = useState(false);
  const [adhkarError, setAdhkarError] = useState<string | null>(null);
  const [adhkarQuery, setAdhkarQuery] = useState('');
  const [selectedAdhkarCat, setSelectedAdhkarCat] = useState<AdhkarCategory | null>(null);

  useEffect(() => {
    if (tab === 'quran' || tab === 'hadith' || tab === 'adhkar') {
      setActiveTab(tab);
    }
  }, [tab]);

  // Load 114 Surahs when Qur'an Tab is active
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

  const openChapter = async (chapter: QuranChapter) => {
    setSelectedChapter(chapter);
    setVerses([]);
    setVersesError(null);
    setVersesLoading(true);
    try {
      const list = await scriptureService.getSurahVerses(chapter.id);
      setVerses(list);
    } catch (err: any) {
      setVersesError(err?.message || 'Unable to load Surah verses.');
    } finally {
      setVersesLoading(false);
    }
  };

  // Load Hadith Section when Hadith Tab + Book active
  const loadHadithSection = async (bookId: string, sectionNo: number) => {
    if (bookId === 'zakat') return;
    setHadithLoading(true);
    setHadithError(null);
    setSingleHadithResult(null);
    try {
      const payload = await scriptureService.getHadithSection(bookId, sectionNo);
      setHadithPayload(payload);
    } catch (err: any) {
      setHadithError(err?.message || 'Unable to load Hadith section.');
    } finally {
      setHadithLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'hadith' && selectedBookId !== 'zakat' && !hadithPayload && !hadithLoading) {
      loadHadithSection(selectedBookId, selectedSection);
    }
  }, [activeTab]);

  const handleSelectBook = (bookId: string) => {
    setSelectedBookId(bookId);
    setHadithSearch('');
    setSingleHadithResult(null);
    if (bookId === 'zakat') return;
    const bookMeta = HADITH_BOOKS.find((b) => b.id === bookId);
    const defaultSec = bookMeta?.defaultSection ?? 1;
    setSelectedSection(defaultSec);
    loadHadithSection(bookId, defaultSec);
  };

  const handleHadithLookup = async () => {
    const trimmed = hadithSearch.trim();
    if (!trimmed || selectedBookId === 'zakat') return;
    const num = Number(trimmed);
    if (Number.isInteger(num) && num > 0) {
      setHadithLoading(true);
      setHadithError(null);
      try {
        const res = await scriptureService.getHadithByNumber(selectedBookId, num);
        setSingleHadithResult(res);
      } catch (err: any) {
        setHadithError(err?.message || `Hadith #${num} not found.`);
      } finally {
        setHadithLoading(false);
      }
    }
  };

  // Load 132 Hisn al-Muslim Categories when user switches to 'hisn'
  const loadAdhkarAll = async () => {
    setAdhkarLoading(true);
    setAdhkarError(null);
    try {
      const list = await scriptureService.getAdhkarCategories();
      setAdhkarCategories(list);
      if (list.length > 0 && !selectedAdhkarCat) {
        const morning = list.find((c) => c.id === 27) || list[0];
        setSelectedAdhkarCat(morning);
      }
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

  const filteredHadiths = useMemo(() => {
    const list = hadithPayload?.hadiths || [];
    const q = hadithSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (h) =>
        String(h.hadithNumber) === q ||
        h.english.toLowerCase().includes(q) ||
        h.arabic.includes(q)
    );
  }, [hadithPayload, hadithSearch]);

  const filteredAdhkarCats = useMemo(() => {
    const q = adhkarQuery.trim().toLowerCase();
    if (!q) return adhkarCategories;
    return adhkarCategories.filter(
      (c) => c.title.toLowerCase().includes(q) || c.arabicTitle.includes(q)
    );
  }, [adhkarCategories, adhkarQuery]);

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
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ════════════════════ QUR'AN ════════════════════ */}
        {activeTab === 'quran' && (
          <>
            {/* Sub-mode chips */}
            <View style={styles.subChipRow}>
              <TouchableOpacity
                style={[styles.subChip, quranMode === 'surahs' && styles.subChipActive]}
                onPress={() => setQuranMode('surahs')}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, quranMode === 'surahs' && styles.subChipTextActive]}>
                  All 114 Surahs
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.subChip, quranMode === 'zakat' && styles.subChipActive]}
                onPress={() => {
                  setQuranMode('zakat');
                  setSelectedChapter(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, quranMode === 'zakat' && styles.subChipTextActive]}>
                  Zakat Key Verses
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

            {quranMode === 'surahs' && !selectedChapter && (
              <>
                <View style={styles.searchBar}>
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

                {chaptersLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Loading all 114 Surahs…</Text>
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
                      onPress={() => openChapter(ch)}
                      activeOpacity={0.82}
                    >
                      <View style={styles.surahBadge}>
                        <Text style={styles.surahBadgeText}>{ch.id}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.surahName}>{ch.nameSimple}</Text>
                        <Text style={styles.surahSub}>
                          {ch.translatedName} · {ch.versesCount} Ayahs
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

            {quranMode === 'surahs' && selectedChapter && (
              <>
                <View style={styles.readerBanner}>
                  <TouchableOpacity
                    style={styles.backPill}
                    onPress={() => setSelectedChapter(null)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="arrow-left" size={15} color={colors.primary} />
                    <Text style={styles.backPillText}>Surahs</Text>
                  </TouchableOpacity>

                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.readerTitle}>
                      {selectedChapter.id}. {selectedChapter.nameSimple}
                    </Text>
                    <Text style={styles.readerSub}>
                      {selectedChapter.translatedName} · {selectedChapter.versesCount} Ayahs
                    </Text>
                  </View>

                  <Text style={styles.readerArabicName}>{selectedChapter.nameArabic}</Text>
                </View>

                {versesLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Loading {selectedChapter.nameSimple}…</Text>
                  </View>
                )}

                {versesError && !versesLoading && (
                  <View style={styles.stateBox}>
                    <Text style={styles.stateError}>{versesError}</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={() => openChapter(selectedChapter)}>
                      <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {!versesLoading &&
                  verses.map((v) => (
                    <View key={v.verseKey} style={styles.card}>
                      <View style={styles.cardTopRow}>
                        <View style={styles.pill}>
                          <Text style={styles.pillText}>
                            {selectedChapter.nameSimple} · {v.verseKey}
                          </Text>
                        </View>
                        <Text style={styles.topicText}>{v.translator}</Text>
                      </View>

                      <View style={styles.arabicBox}>
                        <Text style={styles.arabicText}>{v.arabic}</Text>
                      </View>

                      <Text style={styles.translationText}>{v.translation}</Text>

                      <TouchableOpacity
                        style={styles.aiLinkBtn}
                        onPress={() =>
                          askAI(
                            `Explain Surah ${selectedChapter.nameSimple} (${v.verseKey}): "${v.translation}"`
                          )
                        }
                        activeOpacity={0.8}
                      >
                        <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                        <Text style={styles.aiLinkText}>Explain with MIZAN AI</Text>
                        <MizanIcon name="arrow-right" size={14} color={colors.secondaryLight} />
                      </TouchableOpacity>
                    </View>
                  ))}
              </>
            )}
          </>
        )}

        {/* ════════════════════ HADITH ════════════════════ */}
        {activeTab === 'hadith' && (
          <>
            {/* Book selector horizontal pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizList}>
              {HADITH_BOOKS.map((book) => {
                const active = selectedBookId === book.id;
                return (
                  <TouchableOpacity
                    key={book.id}
                    style={[styles.subChip, active && styles.subChipActive]}
                    onPress={() => handleSelectBook(book.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.subChipText, active && styles.subChipTextActive]}>
                      {book.shortLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              <TouchableOpacity
                style={[styles.subChip, selectedBookId === 'zakat' && styles.subChipActive]}
                onPress={() => handleSelectBook('zakat')}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, selectedBookId === 'zakat' && styles.subChipTextActive]}>
                  Zakat Core
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {selectedBookId === 'zakat' &&
              HADITH_COLLECTION.map((hadith) => (
                <View key={hadith.id} style={styles.card}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.pill}>
                      <Text style={styles.pillText}>{hadith.collection}</Text>
                    </View>
                    <Text style={styles.topicText}>{hadith.narrator}</Text>
                  </View>

                  <Text style={styles.cardTitle}>{hadith.title}</Text>

                  <View style={styles.arabicBox}>
                    <Text style={styles.arabicText}>{hadith.arabic}</Text>
                  </View>

                  <Text style={styles.translationText}>&ldquo;{hadith.translation}&rdquo;</Text>

                  <TouchableOpacity
                    style={styles.aiLinkBtn}
                    onPress={() => askAI(hadith.aiPrompt)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                    <Text style={styles.aiLinkText}>Explain with MIZAN AI</Text>
                    <MizanIcon name="arrow-right" size={14} color={colors.secondaryLight} />
                  </TouchableOpacity>
                </View>
              ))}

            {selectedBookId !== 'zakat' && (
              <>
                <View style={styles.searchRow}>
                  <View style={[styles.searchBar, { flex: 1 }]}>
                    <MizanIcon name="search" size={17} color={colors.textMuted} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Filter text or enter Hadith # (e.g. 1035)..."
                      placeholderTextColor={colors.textMuted}
                      value={hadithSearch}
                      onChangeText={(txt) => {
                        setHadithSearch(txt);
                        if (!txt.trim()) setSingleHadithResult(null);
                      }}
                      onSubmitEditing={handleHadithLookup}
                      returnKeyType="search"
                    />
                  </View>
                  {/^\d+$/.test(hadithSearch.trim()) && (
                    <TouchableOpacity style={styles.lookupBtn} onPress={handleHadithLookup} activeOpacity={0.85}>
                      <Text style={styles.lookupBtnText}>Find #</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {hadithPayload && hadithPayload.sections.length > 0 && !singleHadithResult && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizList}
                  >
                    {hadithPayload.sections.slice(0, 30).map((sec) => {
                      const active = sec.number === selectedSection;
                      return (
                        <TouchableOpacity
                          key={sec.number}
                          style={[styles.secChip, active && styles.secChipActive]}
                          onPress={() => {
                            setSelectedSection(sec.number);
                            loadHadithSection(selectedBookId, sec.number);
                          }}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.secChipText, active && styles.secChipTextActive]} numberOfLines={1}>
                            {sec.number}. {sec.title}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}

                {hadithLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Loading authentic narrations…</Text>
                  </View>
                )}

                {hadithError && !hadithLoading && (
                  <View style={styles.stateBox}>
                    <Text style={styles.stateError}>{hadithError}</Text>
                    <TouchableOpacity
                      style={styles.retryBtn}
                      onPress={() => loadHadithSection(selectedBookId, selectedSection)}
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
                  filteredHadiths.slice(0, 35).map((h) => {
                    const bookLabel = hadithPayload?.bookName || selectedBookId;
                    const primaryGrade = h.grades?.[0]?.grade;
                    return (
                      <View key={`${h.hadithNumber}`} style={styles.card}>
                        <View style={styles.cardTopRow}>
                          <View style={styles.pill}>
                            <Text style={styles.pillText}>
                              {bookLabel} · #{h.hadithNumber}
                            </Text>
                          </View>
                          <Text style={styles.gradeText}>
                            {primaryGrade || hadithPayload?.sectionTitle || ''}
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
                              `Explain Hadith #${h.hadithNumber} from ${bookLabel}: "${h.english.slice(0, 260)}"`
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

        {/* ════════════════════ ADHKAR ════════════════════ */}
        {activeTab === 'adhkar' && (
          <>
            <View style={styles.subChipRow}>
              <TouchableOpacity
                style={[styles.subChip, adhkarMode === 'featured' && styles.subChipActive]}
                onPress={() => setAdhkarMode('featured')}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, adhkarMode === 'featured' && styles.subChipTextActive]}>
                  Featured Daily
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.subChip, adhkarMode === 'hisn' && styles.subChipActive]}
                onPress={() => setAdhkarMode('hisn')}
                activeOpacity={0.8}
              >
                <Text style={[styles.subChipText, adhkarMode === 'hisn' && styles.subChipTextActive]}>
                  Full Hisn al-Muslim (132)
                </Text>
              </TouchableOpacity>
            </View>

            {adhkarMode === 'featured' &&
              ADHKAR_COLLECTION.map((dhikr) => (
                <View key={dhikr.id} style={styles.card}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.pill}>
                      <Text style={styles.pillText}>{dhikr.category}</Text>
                    </View>
                    <Text style={styles.topicText}>{dhikr.source}</Text>
                  </View>

                  <Text style={styles.cardTitle}>{dhikr.title}</Text>

                  <View style={styles.arabicBox}>
                    <Text style={styles.arabicText}>{dhikr.arabic}</Text>
                  </View>

                  <Text style={styles.translitText}>{dhikr.transliteration}</Text>
                  <Text style={styles.translationText}>{dhikr.translation}</Text>

                  {renderTasbihRow(dhikr.id, dhikr.targetCount)}

                  <TouchableOpacity
                    style={styles.aiLinkBtn}
                    onPress={() => askAI(dhikr.aiPrompt)}
                    activeOpacity={0.8}
                  >
                    <MizanIcon name="ai-star" size={14} color={colors.white} accentColor={colors.secondaryLight} />
                    <Text style={styles.aiLinkText}>Virtue &amp; Explanation</Text>
                    <MizanIcon name="arrow-right" size={14} color={colors.secondaryLight} />
                  </TouchableOpacity>
                </View>
              ))}

            {adhkarMode === 'hisn' && (
              <>
                <View style={styles.searchBar}>
                  <MizanIcon name="search" size={17} color={colors.textMuted} />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search 132 Hisn al-Muslim categories (e.g. morning, sleep, travel)..."
                    placeholderTextColor={colors.textMuted}
                    value={adhkarQuery}
                    onChangeText={setAdhkarQuery}
                  />
                </View>

                {adhkarLoading && (
                  <View style={styles.stateBox}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.stateText}>Loading Hisn al-Muslim…</Text>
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

                {!adhkarLoading && filteredAdhkarCats.length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizList}
                  >
                    {filteredAdhkarCats.slice(0, 40).map((cat) => {
                      const active = selectedAdhkarCat?.id === cat.id;
                      return (
                        <TouchableOpacity
                          key={cat.id}
                          style={[styles.secChip, active && styles.secChipActive]}
                          onPress={() => setSelectedAdhkarCat(cat)}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.secChipText, active && styles.secChipTextActive]} numberOfLines={1}>
                            {cat.title}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}

                {!adhkarLoading &&
                  selectedAdhkarCat &&
                  selectedAdhkarCat.entries.map((item) => (
                    <View key={item.id} style={styles.card}>
                      <View style={styles.cardTopRow}>
                        <View style={styles.pill}>
                          <Text style={styles.pillText}>{item.categoryTitle}</Text>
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
    gap: 8,
    marginBottom: 2,
  },
  horizList: {
    gap: 8,
    paddingVertical: 2,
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

  secChip: {
    maxWidth: 210,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  secChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secChipText: {
    fontFamily: typography.bodyMedium,
    fontSize: 12,
    color: colors.goldText,
  },
  secChipTextActive: {
    color: colors.white,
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
  readerArabicName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.goldText,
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
