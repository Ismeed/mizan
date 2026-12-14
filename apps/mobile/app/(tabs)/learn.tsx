import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import {
  QURAN_VERSES,
  HADITH_COLLECTION,
  ADHKAR_COLLECTION,
} from '../../src/data/islamicLibrary';

type SectionTab = 'quran' | 'hadith' | 'adhkar';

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
      <Header title="Qur'an, Hadith & Adhkar" showBack={false} />

      {/* Minimalist 3-Segment Control */}
      <View style={styles.segmentWrap}>
        {(
          [
            { id: 'quran', label: "Qur'an", icon: 'book-outline' },
            { id: 'hadith', label: 'Hadith', icon: 'ribbon-outline' },
            { id: 'adhkar', label: 'Adhkar', icon: 'moon-outline' },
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
              <Ionicons
                name={item.icon}
                size={15}
                color={active ? colors.primaryDark : colors.textMuted}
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
                activeOpacity={0.75}
              >
                <Ionicons name="sparkles" size={14} color={colors.secondary} />
                <Text style={styles.aiLinkText}>Explain with MIZAN AI</Text>
                <Ionicons name="arrow-forward" size={14} color={colors.secondary} />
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
                activeOpacity={0.75}
              >
                <Ionicons name="sparkles" size={14} color={colors.secondary} />
                <Text style={styles.aiLinkText}>Explain with MIZAN AI</Text>
                <Ionicons name="arrow-forward" size={14} color={colors.secondary} />
              </TouchableOpacity>
            </View>
          ))}

        {/* ── ADHKAR ── */}
        {activeTab === 'adhkar' &&
          ADHKAR_COLLECTION.map((dhikr) => {
            const current = counts[dhikr.id] ?? 0;
            const completed = current >= dhikr.targetCount;
            const progressPct = Math.min(100, Math.round((current / dhikr.targetCount) * 100));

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

                {/* Progress bar */}
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
                </View>

                <View style={styles.dhikrFooter}>
                  <TouchableOpacity
                    style={[styles.countBtn, completed && styles.countBtnDone]}
                    onPress={() => incrementDhikr(dhikr.id, dhikr.targetCount)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={completed ? 'checkmark-circle' : 'add-circle-outline'}
                      size={18}
                      color={completed ? colors.primaryDark : colors.secondary}
                    />
                    <Text style={[styles.countBtnText, completed && styles.countBtnTextDone]}>
                      {completed ? `Completed (${dhikr.targetCount})` : `Tap Dhikr · ${current} / ${dhikr.targetCount}`}
                    </Text>
                  </TouchableOpacity>

                  {current > 0 && (
                    <TouchableOpacity
                      style={styles.resetBtn}
                      onPress={() => resetDhikr(dhikr.id)}
                      accessibilityLabel="Reset counter"
                    >
                      <Ionicons name="refresh" size={16} color={colors.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity
                  style={[styles.aiLinkBtn, { marginTop: 12 }]}
                  onPress={() => askAI(dhikr.aiPrompt)}
                  activeOpacity={0.75}
                >
                  <Ionicons name="sparkles" size={14} color={colors.secondary} />
                  <Text style={styles.aiLinkText}>Virtue &amp; Explanation with MIZAN AI</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.secondary} />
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
    marginHorizontal: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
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
    borderRadius: borderRadius.md,
  },
  segmentBtnActive: {
    backgroundColor: colors.secondary,
  },
  segmentText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.textMuted,
  },
  segmentTextActive: {
    color: colors.primaryDark,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: 8,
  },
  pill: {
    backgroundColor: colors.secondary + '1A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  pillText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    color: colors.secondary,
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
    fontSize: 16,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  arabicBox: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderRightWidth: 3,
    borderRightColor: colors.secondary,
  },
  arabicText: {
    fontSize: 20,
    lineHeight: 34,
    color: colors.white,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  translitText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12.5,
    color: colors.secondary,
    marginBottom: 4,
  },
  translationText: {
    fontFamily: typography.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  aiLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: spacing.xs,
  },
  aiLinkText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12.5,
    color: colors.secondary,
  },
  progressTrack: {
    height: 4,
    backgroundColor: colors.background,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.secondary,
  },
  dhikrFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.secondary + '55',
  },
  countBtnDone: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  countBtnText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.secondary,
  },
  countBtnTextDone: {
    color: colors.primaryDark,
  },
  resetBtn: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
