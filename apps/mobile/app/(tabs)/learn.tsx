import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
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

type SectionTab = 'quran' | 'hadith' | 'adhkar';

const RING_SIZE = 44;
const STROKE_W = 3.5;
const RADIUS = (RING_SIZE - STROKE_W) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ScriptureScreen() {
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: SectionTab }>();
  const [activeTab, setActiveTab] = useState<SectionTab>('quran');
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (tab === 'quran' || tab === 'hadith' || tab === 'adhkar') {
      setActiveTab(tab);
    }
  }, [tab]);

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
        {/* ── QUR'AN ── */}
        {activeTab === 'quran' &&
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

        {/* ── HADITH ── */}
        {activeTab === 'hadith' &&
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

        {/* ── ADHKAR ── */}
        {activeTab === 'adhkar' &&
          ADHKAR_COLLECTION.map((dhikr) => {
            const current = counts[dhikr.id] ?? 0;
            const completed = current >= dhikr.targetCount;
            const ratio = Math.min(1, current / dhikr.targetCount);
            const dashOffset = CIRCUMFERENCE * (1 - ratio);

            return (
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

                <View style={styles.tasbihRow}>
                  <TouchableOpacity
                    style={[styles.tasbihBtn, completed && styles.tasbihBtnDone]}
                    onPress={() => incrementDhikr(dhikr.id, dhikr.targetCount)}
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
                        {current} / {dhikr.targetCount} recitations
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {current > 0 && (
                    <TouchableOpacity
                      style={styles.resetBtn}
                      onPress={() => resetDhikr(dhikr.id)}
                      accessibilityLabel="Reset counter"
                    >
                      <MizanIcon name="refresh" size={18} color={colors.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>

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
            );
          })}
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
    paddingBottom: 110,
    gap: spacing.md,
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
    fontSize: 22,
    lineHeight: 38,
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
