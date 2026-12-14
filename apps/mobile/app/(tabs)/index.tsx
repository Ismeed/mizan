import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Logo } from '../../src/components/ui/Logo';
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

  const openScriptureTab = (tab: 'quran' | 'hadith' | 'adhkar') => {
    router.push({
      pathname: '/(tabs)/learn',
      params: { tab },
    } as any);
  };

  const handleMirathComingSoon = () => {
    Alert.alert(
      'Inheritance (Mirath) — Coming Soon',
      'We are starting with Zakat to deliver a focused, effortless experience. The full Mirath calculator is coming soon — and you can ask MIZAN AI any inheritance question anytime.',
      [
        { text: 'Ask MIZAN AI', onPress: () => router.push({ pathname: '/(tabs)/ai-assistant', params: { message: 'Explain Islamic inheritance (Mirath) basics from Surah An-Nisa.' } } as any) },
        { text: 'Close', style: 'cancel' },
      ]
    );
  };

  return (
    <SafeScreen edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Minimal Header */}
        <View style={styles.header}>
          <Logo size={34} showText={false} layout="horizontal" />
          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={() => router.push('/notifications')}
            accessibilityLabel="Notifications"
          >
            <Ionicons name="notifications-outline" size={22} color={colors.white} />
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>Assalamu Alaikum, {user?.name || 'Friend'}</Text>
          <Text style={styles.subtitle}>Zakat, Qur&apos;an, Hadith &amp; Adhkar — guided by MIZAN AI</Text>
        </View>

        {/* Primary Focus: Zakat Calculator Hero Card */}
        <TouchableOpacity
          style={styles.heroCard}
          onPress={() => router.push('/zakat')}
          activeOpacity={0.88}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.heroIconWrap}>
              <Ionicons name="calculator" size={24} color={colors.primaryDark} />
            </View>
            <View style={styles.profilePill}>
              <Text style={styles.profilePillText}>{madhhabLabel} · {currency}</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>Zakat Calculator</Text>
          <Text style={styles.heroDesc}>
            Calculate Cash, Gold, Business, Agriculture &amp; Livestock with verified Qur&apos;an, Hadith &amp; AI explanations.
          </Text>

          <View style={styles.heroCta}>
            <Text style={styles.heroCtaText}>Calculate Zakat</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.primaryDark} />
          </View>
        </TouchableOpacity>

        {/* Qur'an, Hadith & Adhkar Strip */}
        <Text style={styles.sectionLabel}>Daily Worship &amp; Knowledge</Text>
        <View style={styles.scriptureRow}>
          <TouchableOpacity style={styles.scriptureTile} onPress={() => openScriptureTab('quran')} activeOpacity={0.8}>
            <View style={styles.scriptureIcon}>
              <Ionicons name="book-outline" size={20} color={colors.secondary} />
            </View>
            <Text style={styles.scriptureTitle}>Qur&apos;an</Text>
            <Text style={styles.scriptureSub}>Key Verses</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.scriptureTile} onPress={() => openScriptureTab('hadith')} activeOpacity={0.8}>
            <View style={styles.scriptureIcon}>
              <Ionicons name="ribbon-outline" size={20} color={colors.secondary} />
            </View>
            <Text style={styles.scriptureTitle}>Hadith</Text>
            <Text style={styles.scriptureSub}>Authentic</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.scriptureTile} onPress={() => openScriptureTab('adhkar')} activeOpacity={0.8}>
            <View style={styles.scriptureIcon}>
              <Ionicons name="moon-outline" size={20} color={colors.secondary} />
            </View>
            <Text style={styles.scriptureTitle}>Adhkar</Text>
            <Text style={styles.scriptureSub}>Daily Dhikr</Text>
          </TouchableOpacity>
        </View>

        {/* Consistent MIZAN AI Entry */}
        <TouchableOpacity
          style={styles.aiBanner}
          onPress={() => router.push('/(tabs)/ai-assistant')}
          activeOpacity={0.85}
        >
          <View style={styles.aiBadge}>
            <Ionicons name="sparkles" size={18} color={colors.primaryDark} />
          </View>
          <View style={styles.aiTextWrap}>
            <Text style={styles.aiTitle}>Ask MIZAN AI</Text>
            <Text style={styles.aiSub}>Zakat rulings, Qur&apos;an &amp; Hadith citations</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.secondary} />
        </TouchableOpacity>

        {/* Single Upcoming Module: Mirath Coming Soon */}
        <TouchableOpacity
          style={styles.comingSoonCard}
          onPress={handleMirathComingSoon}
          activeOpacity={0.8}
        >
          <View style={styles.comingSoonLeft}>
            <View style={styles.comingSoonIcon}>
              <Ionicons name="people-outline" size={20} color={colors.textMuted} />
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
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  greetingContainer: {
    marginBottom: spacing.lg,
  },
  greeting: {
    fontFamily: typography.heading,
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: typography.body,
    fontSize: 13,
    color: colors.textMuted,
  },
  heroCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.secondary + '66',
    marginBottom: spacing.xl,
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
    borderRadius: 14,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  profilePillText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    color: colors.secondary,
  },
  heroTitle: {
    fontFamily: typography.heading,
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 6,
  },
  heroDesc: {
    fontFamily: typography.body,
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.md,
    paddingVertical: 13,
  },
  heroCtaText: {
    fontFamily: typography.bodyBold,
    fontSize: 15,
    color: colors.primaryDark,
  },
  sectionLabel: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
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
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  scriptureIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  scriptureTitle: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    color: colors.white,
  },
  scriptureSub: {
    fontFamily: typography.body,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.secondary + '40',
    marginBottom: spacing.md,
  },
  aiBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  aiTextWrap: {
    flex: 1,
  },
  aiTitle: {
    fontFamily: typography.bodySemiBold,
    fontSize: 15,
    color: colors.white,
  },
  aiSub: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  comingSoonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    opacity: 0.85,
  },
  comingSoonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.sm,
  },
  comingSoonIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  comingSoonTitle: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    color: colors.textSecondary,
  },
  comingSoonSub: {
    fontFamily: typography.body,
    fontSize: 11.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  comingSoonPill: {
    backgroundColor: colors.secondary + '1A',
    borderWidth: 1,
    borderColor: colors.secondary + '55',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  comingSoonPillText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    color: colors.secondary,
  },
});
