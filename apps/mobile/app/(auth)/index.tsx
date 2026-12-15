import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Linking, Alert, ActivityIndicator, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Rect, Circle } from 'react-native-svg';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Logo } from '../../src/components/ui/Logo';
import { MizanIcon } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { authSupabaseService, resolveGoogleFirstName, resolveGoogleFullName } from '../../src/services/auth.supabase.service';
import { useAuthStore } from '../../src/stores/auth.store';

export default function AuthLandingScreen() {
  const router = useRouter();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg]               = useState<string | null>(null);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(28)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 550, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 550, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleGooglePress = async () => {
    setErrorMsg(null);

    const isExpoGo =
      Platform.OS !== 'web' &&
      (Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
       (Constants as any).appOwnership === 'expo');

    if (isExpoGo) {
      Alert.alert(
        'Expo Go Environment',
        'Google sign-in requires the MIZAN development build or Expo Web. Email OTP remains available in Expo Go.'
      );
      return;
    }

    setIsGoogleLoading(true);
    let succeeded = false;
    try {
      const result = await authSupabaseService.signInWithGoogle();

      if (Platform.OS === 'web' && !result) {
        succeeded = true;
        return;
      }

      if (!result || !result.session || !result.user) {
        setErrorMsg('Google sign-in was cancelled or dismissed.');
        return;
      }

      succeeded = true;
      useAuthStore.getState().setSession(result.session, result.profile);

      const user = result.user;

      if (result.profile?.onboardingCompleted) {
        router.replace('/(auth)/splash');
      } else {
        const proposedName = resolveGoogleFullName(user) || resolveGoogleFirstName(user);
        router.replace({
          pathname: '/(auth)/confirm-name',
          params: { googleName: proposedName },
        });
      }
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Google sign-in failed. Please try again.');
    } finally {
      if (!succeeded) {
        setIsGoogleLoading(false);
      }
    }
  };

  if (isGoogleLoading) {
    return (
      <SafeScreen edges={['top', 'bottom', 'left', 'right']} style={styles.splashOverlay}>
        <View style={styles.splashCenter}>
          <Logo size={92} showText={false} markVariant="emerald" />
          <Text style={styles.appName}>MIZAN</Text>
          <Text style={styles.splashSub}>JUSTICE IN EVERY CALCULATION</Text>
          <View style={styles.splashLoaderRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.splashStatus}>Completing Google sign-in…</Text>
          </View>
        </View>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen edges={['top', 'bottom', 'left', 'right']} style={styles.screen}>
      {/* Subtle Islamic geometric Khatam lattice ornament */}
      <View style={styles.ornamentWrap} pointerEvents="none">
        <Svg width={340} height={340} viewBox="0 0 340 340" fill="none">
          <Circle cx="170" cy="170" r="145" stroke={colors.primary} strokeOpacity={0.05} strokeWidth={1} />
          <Circle cx="170" cy="170" r="110" stroke={colors.secondary} strokeOpacity={0.09} strokeWidth={1} />
          <Rect x="75" y="75" width="190" height="190" rx="18" stroke={colors.primary} strokeOpacity={0.05} strokeWidth={1} />
          <Rect
            x="75"
            y="75"
            width="190"
            height="190"
            rx="18"
            transform="rotate(45 170 170)"
            stroke={colors.secondary}
            strokeOpacity={0.08}
            strokeWidth={1}
          />
        </Svg>
      </View>

      <View style={styles.content}>
        {/* ── Brand Hero ── */}
        <Animated.View style={[styles.brand, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Logo size={80} showText={false} markVariant="emerald" />

          <View style={styles.editionPill}>
            <MizanIcon name="ai-star" size={12} color={colors.goldText} accentColor={colors.secondary} />
            <Text style={styles.editionText}>ISLAMIC WEALTH &amp; KNOWLEDGE</Text>
          </View>

          <Text style={styles.appName}>MIZAN</Text>
          <Text style={styles.tagline}>Justice in Every Calculation</Text>
          <Text style={styles.description}>
            Precision Zakat calculations, Qur&apos;an, Hadith,{'\n'}
            Adhkar, and trusted Islamic AI guidance.
          </Text>
        </Animated.View>

        {/* ── Elevated Pure White Auth Card ── */}
        <Animated.View style={[styles.authCard, { opacity: fadeAnim }]}>
          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={styles.googleBtn}
            activeOpacity={0.86}
            onPress={handleGooglePress}
            disabled={isGoogleLoading}
          >
            <View style={styles.googleIconBg}>
              <MizanIcon name="google" size={18} />
            </View>
            <Text style={styles.googleBtnText} numberOfLines={1}>
              Continue with Google
            </Text>
            <View style={styles.recommendedBadge}>
              <Text style={styles.recommendedText}>Fast</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.emailBtn}
            activeOpacity={0.82}
            onPress={() => router.push('/(auth)/email-auth')}
          >
            <MizanIcon name="mail" size={19} color={colors.primary} accentColor={colors.secondary} />
            <Text style={styles.emailBtnText}>Continue with Email</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Legal Footer ── */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By continuing, you agree to our{' '}
            <Text style={styles.footerLink} onPress={() => Linking.openURL('https://mizan.app/terms').catch(() => {})}>
              Terms
            </Text>
            {' & '}
            <Text style={styles.footerLink} onPress={() => Linking.openURL('https://mizan.app/privacy').catch(() => {})}>
              Privacy Policy
            </Text>
          </Text>
        </View>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  splashOverlay: {
    backgroundColor: colors.background,
  },
  splashCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  splashSub: {
    marginTop: 6,
    fontFamily: typography.bodySemiBold,
    fontSize: 11,
    letterSpacing: 3,
    color: colors.goldText,
  },
  splashLoaderRow: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  splashStatus: {
    fontFamily: typography.bodyMedium,
    fontSize: 13.5,
    color: colors.textSecondary,
  },
  ornamentWrap: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  brand: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  editionPill: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.goldTint,
    borderWidth: 1,
    borderColor: colors.borderGold,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
  },
  editionText: {
    fontFamily: typography.bodyBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: colors.goldText,
  },
  appName: {
    marginTop: spacing.sm,
    fontFamily: typography.heading,
    fontSize: 36,
    color: colors.textPrimary,
    letterSpacing: 6,
  },
  tagline: {
    marginTop: 4,
    fontFamily: typography.headingMedium,
    fontSize: 16,
    color: colors.primary,
  },
  description: {
    marginTop: spacing.sm,
    fontFamily: typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },

  authCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
    gap: spacing.md,
  },
  errorBox: {
    backgroundColor: colors.errorTint,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
  },
  errorText: {
    fontFamily: typography.body,
    fontSize: 13,
    color: colors.error,
    textAlign: 'center',
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  googleIconBg: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleBtnText: {
    flex: 1,
    fontFamily: typography.bodySemiBold,
    fontSize: 15,
    color: colors.white,
  },
  recommendedBadge: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  recommendedText: {
    fontFamily: typography.bodyBold,
    fontSize: 10,
    color: colors.primaryDark,
    letterSpacing: 0.4,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textMuted,
  },
  emailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1.3,
    borderColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
  },
  emailBtnText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 15,
    color: colors.primary,
  },

  footer: {
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  footerText: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  footerLink: {
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
    textDecorationLine: 'underline',
  },
});
