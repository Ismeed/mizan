import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Circle } from 'react-native-svg';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Logo } from '../../src/components/ui/Logo';
import { MizanIcon } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { useAuth } from '../../src/hooks/useAuth';
import { useSettingsStore } from '../../src/stores/settings.store';
import { MadhhabProvider } from '../../src/providers/madhhab.provider';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { madhhab, currency } = useSettingsStore();
  const madhhabLabel = MadhhabProvider.getDisplayName(madhhab);
  const firstName = user?.name?.split(' ')[0] || 'Friend';

  const openScriptureTab = (tab: 'quran' | 'hadith' | 'adhkar') => {
    router.push({
      pathname: '/(tabs)/learn',
      params: { tab },
    } as any);
  };

  const askAIPrompt = (message: string) => {
    router.push({
      pathname: '/(tabs)/ai-assistant',
      params: { message },
    } as any);
  };

  const handleMirathComingSoon = () => {
    Alert.alert(
      'Inheritance (Mirath) — Coming Soon',
      'We are starting with Zakat to deliver a focused, effortless experience. The full Mirath calculator is coming soon — and you can ask MIZAN AI any inheritance question anytime.',
      [
        {
          text: 'Ask MIZAN AI',
          onPress: () => askAIPrompt('Explain Islamic inheritance (Mirath) basics from Surah An-Nisa.'),
        },
        { text: 'Close', style: 'cancel' },
      ]
    );
  };

  return (
    <SafeScreen edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* ── Crisp Editorial Top Header ── */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Logo size={36} showText={false} markVariant="emerald" />
            <View>
              <Text style={styles.brandWordmark}>MIZAN</Text>
              <Text style={styles.brandTag}>{madhhabLabel} · {currency}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={() => router.push('/notifications')}
            accessibilityLabel="Notifications"
            activeOpacity={0.75}
          >
            <MizanIcon name="bell" size={20} color={colors.primary} accentColor={colors.secondary} duotone />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>

        {/* ── Greeting ── */}
        <View style={styles.greetingContainer}>
          <Text style={styles.salamArabic}>السَّلَامُ عَلَيْكُمْ</Text>
          <Text style={styles.greeting}>Assalamu Alaikum, {firstName}</Text>
          <Text style={styles.subtitle}>Zakat clarity, Qur&apos;an, Hadith &amp; Adhkar in one sanctuary.</Text>
        </View>

        {/* ── Flagship Royal Emerald Hero Zakat Vault Card ── */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push('/zakat')}
          style={styles.heroShadowWrap}
        >
          <LinearGradient
            colors={['#08291E', '#0F4C3A', '#17664D']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            {/* Geometric Islamic Khatam Filigree Watermark */}
            <View style={styles.heroFiligree} pointerEvents="none">
              <Svg width={160} height={160} viewBox="0 0 160 160" fill="none">
                <Circle cx="95" cy="65" r="56" stroke={colors.secondaryLight} strokeOpacity={0.14} strokeWidth={1.2} />
                <Rect x="50" y="20" width="90" height="90" rx="10" stroke={colors.secondaryLight} strokeOpacity={0.14} strokeWidth={1.2} />
                <Rect
                  x="50"
                  y="20"
                  width="90"
                  height="90"
                  rx="10"
                  transform="rotate(45 95 65)"
                  stroke={colors.secondaryLight}
                  strokeOpacity={0.14}
                  strokeWidth={1.2}
                />
              </Svg>
            </View>

            <View style={styles.heroTopRow}>
              <View style={styles.heroIconWrap}>
                <MizanIcon name="zakat-vault" size={22} color={colors.primaryDark} accentColor={colors.primary} duotone />
              </View>
              <View style={styles.profilePill}>
                <Text style={styles.profilePillText}>{madhhabLabel} · {currency}</Text>
              </View>
            </View>

            <Text style={styles.heroEyebrow}>OBLIGATORY PURIFICATION</Text>
            <Text style={styles.heroTitle}>Zakat Calculator</Text>
            <Text style={styles.heroDesc}>
              Cash, Gold &amp; Silver, Business, Agriculture &amp; Livestock with live Qur&apos;an, Hadith &amp; AI citations.
            </Text>

            <View style={styles.heroBottomRow}>
              <View style={styles.heroCta}>
                <Text style={styles.heroCtaText}>Calculate Zakat</Text>
                <MizanIcon name="arrow-right" size={16} color={colors.primaryDark} />
              </View>
              <Text style={styles.heroRateHint}>2.5% · 5% · 10%</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* ── Daily Worship & Knowledge Bento ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>Daily Worship &amp; Knowledge</Text>
          <TouchableOpacity onPress={() => openScriptureTab('quran')} activeOpacity={0.7}>
            <Text style={styles.sectionAction}>Explore All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.scriptureRow}>
          <TouchableOpacity style={styles.scriptureTile} onPress={() => openScriptureTab('quran')} activeOpacity={0.8}>
            <Text style={styles.arabicScriptBadge}>القرآن</Text>
            <View style={styles.scriptureIcon}>
              <MizanIcon name="quran" size={22} color={colors.primary} accentColor={colors.secondary} duotone />
            </View>
            <Text style={styles.scriptureTitle}>Qur&apos;an</Text>
            <Text style={styles.scriptureSub}>Key Verses</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.scriptureTile} onPress={() => openScriptureTab('hadith')} activeOpacity={0.8}>
            <Text style={styles.arabicScriptBadge}>الحديث</Text>
            <View style={[styles.scriptureIcon, styles.scriptureIconGold]}>
              <MizanIcon name="hadith" size={22} color={colors.goldText} accentColor={colors.secondary} duotone />
            </View>
            <Text style={styles.scriptureTitle}>Hadith</Text>
            <Text style={styles.scriptureSub}>Authentic</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.scriptureTile} onPress={() => openScriptureTab('adhkar')} activeOpacity={0.8}>
            <Text style={styles.arabicScriptBadge}>الأذكار</Text>
            <View style={styles.scriptureIcon}>
              <MizanIcon name="adhkar" size={22} color={colors.primary} accentColor={colors.secondary} duotone />
            </View>
            <Text style={styles.scriptureTitle}>Adhkar</Text>
            <Text style={styles.scriptureSub}>+ Tasbih</Text>
          </TouchableOpacity>
        </View>

        {/* ── MIZAN AI Concierge Bento Card ── */}
        <View style={styles.aiCard}>
          <TouchableOpacity
            style={styles.aiCardTop}
            onPress={() => router.push('/(tabs)/ai-assistant')}
            activeOpacity={0.8}
          >
            <View style={styles.aiCrest}>
              <MizanIcon name="ai-star" size={22} color={colors.secondaryLight} accentColor={colors.secondary} duotone />
            </View>
            <View style={styles.aiTextWrap}>
              <Text style={styles.aiTitle}>MIZAN Islamic AI</Text>
              <Text style={styles.aiSub}>Contextual rulings backed by Qur&apos;an &amp; Hadith</Text>
            </View>
            <View style={styles.aiGoCircle}>
              <MizanIcon name="chevron-right" size={18} color={colors.primary} />
            </View>
          </TouchableOpacity>

          <View style={styles.aiChipsRow}>
            <TouchableOpacity
              style={styles.aiChip}
              onPress={() => askAIPrompt('What is the Nisab for gold and silver?')}
              activeOpacity={0.75}
            >
              <Text style={styles.aiChipText}>Gold &amp; Silver Nisab</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.aiChip}
              onPress={() => askAIPrompt('Who are the 8 recipients of Zakat (9:60)?')}
              activeOpacity={0.75}
            >
              <Text style={styles.aiChipText}>8 Recipients (9:60)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Single Upcoming Module: Mirath Coming Soon ── */}
        <TouchableOpacity
          style={styles.comingSoonCard}
          onPress={handleMirathComingSoon}
          activeOpacity={0.8}
        >
          <View style={styles.comingSoonLeft}>
            <View style={styles.comingSoonIcon}>
              <MizanIcon name="heritage" size={20} color={colors.textSecondary} accentColor={colors.secondary} duotone />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.comingSoonTitle}>Inheritance (Mirath)</Text>
              <Text style={styles.comingSoonSub}>Faraid estate distribution calculator</Text>
            </View>
          </View>
          <View style={styles.comingSoonPill}>
            <Text style={styles.comingSoonPillText}>Coming Soon</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandWordmark: {
    fontFamily: typography.heading,
    fontSize: 16,
    color: colors.textPrimary,
    letterSpacing: 2.2,
  },
  brandTag: {
    fontFamily: typography.bodyMedium,
    fontSize: 11,
    color: colors.textMuted,
  },
  notificationBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.secondary,
  },
  greetingContainer: {
    marginBottom: spacing.md,
  },
  salamArabic: {
    fontSize: 15,
    color: colors.goldText,
    fontWeight: '600',
    textAlign: 'left',
    marginBottom: 2,
  },
  greeting: {
    fontFamily: typography.heading,
    fontSize: 25,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: typography.body,
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 20,
  },

  heroShadowWrap: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.xl,
    shadowColor: '#08291E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 7,
  },
  heroCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(230, 197, 103, 0.28)',
  },
  heroFiligree: {
    position: 'absolute',
    top: -12,
    right: -18,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(230, 197, 103, 0.35)',
  },
  profilePillText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    color: colors.secondaryLight,
  },
  heroEyebrow: {
    fontFamily: typography.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.secondaryLight,
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: typography.heading,
    fontSize: 24,
    color: colors.white,
    marginBottom: 6,
  },
  heroDesc: {
    fontFamily: typography.body,
    fontSize: 13.5,
    color: 'rgba(255, 255, 255, 0.86)',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.full,
    paddingVertical: 11,
    paddingHorizontal: 18,
  },
  heroCtaText: {
    fontFamily: typography.bodyBold,
    fontSize: 14,
    color: colors.primaryDark,
  },
  heroRateHint: {
    fontFamily: typography.mono,
    fontSize: 11,
    color: colors.secondaryLight,
  },

  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionLabel: {
    fontFamily: typography.bodyBold,
    fontSize: 12,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionAction: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    color: colors.primary,
  },
  scriptureRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  scriptureTile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  arabicScriptBadge: {
    fontSize: 12,
    color: colors.goldText,
    marginBottom: 6,
    fontWeight: '600',
  },
  scriptureIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.emeraldTint,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  scriptureIconGold: {
    backgroundColor: colors.goldTint,
  },
  scriptureTitle: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  scriptureSub: {
    fontFamily: typography.body,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },

  aiCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1.2,
    borderColor: colors.borderGold,
    marginBottom: spacing.md,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  aiCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiCrest: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  aiTextWrap: {
    flex: 1,
  },
  aiTitle: {
    fontFamily: typography.headingMedium,
    fontSize: 16,
    color: colors.textPrimary,
  },
  aiSub: {
    fontFamily: typography.body,
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 2,
  },
  aiGoCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  aiChip: {
    backgroundColor: colors.goldTint,
    borderWidth: 1,
    borderColor: colors.borderGold,
    borderRadius: borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  aiChipText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11.5,
    color: colors.goldText,
  },

  comingSoonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  comingSoonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.sm,
  },
  comingSoonIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  comingSoonTitle: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  comingSoonSub: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  comingSoonPill: {
    backgroundColor: colors.goldTint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  comingSoonPillText: {
    fontFamily: typography.bodyBold,
    fontSize: 10.5,
    color: colors.goldText,
  },
});
