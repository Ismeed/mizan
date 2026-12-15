import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { Logo } from '../../src/components/ui/Logo';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import {
  authSupabaseService,
  resolveGoogleFirstName,
  resolveGoogleFullName,
} from '../../src/services/auth.supabase.service';
import { useAuthStore } from '../../src/stores/auth.store';
import { supabase } from '../../src/lib/supabase';

/**
 * Fallback route for Android / iOS deep-link redirects (`mizan://auth/callback`)
 * Styled identically to the MIZAN Splash screen so returning from Google OAuth
 * transitions seamlessly: Google -> Splash -> Home without flashing Sign-In.
 */
export default function OAuthCallbackScreen() {
  const router = useRouter();
  const [statusText, setStatusText] = useState('Completing Google sign-in…');

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await new Promise((r) => setTimeout(r, 300));
        if (!active) return;

        const existing = await supabase.auth.getSession();
        if (existing.data.session) {
          const restored = await authSupabaseService.restoreSession();
          if (!active) return;
          if (restored) {
            useAuthStore.getState().setSession(restored.session, restored.profile);
            if (restored.profile?.onboardingCompleted) {
              router.replace('/(auth)/splash');
            } else {
              const proposedName =
                resolveGoogleFullName(restored.user) ||
                resolveGoogleFirstName(restored.user);
              router.replace({
                pathname: '/(auth)/confirm-name',
                params: { googleName: proposedName },
              });
            }
            return;
          }
        }

        const initialUrl = await Linking.getInitialURL();
        if (initialUrl && (initialUrl.includes('code=') || initialUrl.includes('access_token=') || initialUrl.includes('error='))) {
          const result = await authSupabaseService.completeOAuthFromUrl(initialUrl);
          if (!active) return;
          if (result) {
            useAuthStore.getState().setSession(result.session, result.profile);
            if (result.profile?.onboardingCompleted) {
              router.replace('/(auth)/splash');
            } else {
              const proposedName =
                resolveGoogleFullName(result.user) ||
                resolveGoogleFirstName(result.user);
              router.replace({
                pathname: '/(auth)/confirm-name',
                params: { googleName: proposedName },
              });
            }
            return;
          }
        }

        if (active) {
          router.replace('/(auth)');
        }
      } catch (err: any) {
        if (!active) return;
        setStatusText(err?.message ?? 'Sign-in could not be completed.');
        setTimeout(() => {
          if (active) router.replace('/(auth)');
        }, 1200);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        <Logo size={92} showText={false} markVariant="emerald" />
        <Text style={styles.brand}>MIZAN</Text>
        <Text style={styles.tagline}>JUSTICE IN EVERY CALCULATION</Text>
        <View style={styles.loaderRow}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.text}>{statusText}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  inner: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  brand: {
    marginTop: 14,
    fontFamily: typography.heading,
    fontSize: 34,
    color: colors.textPrimary,
    letterSpacing: 7,
  },
  tagline: {
    marginTop: 6,
    fontFamily: typography.bodySemiBold,
    fontSize: 10.5,
    color: colors.goldText,
    letterSpacing: 2.8,
  },
  loaderRow: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  text: {
    color: colors.textSecondary,
    fontFamily: typography.bodyMedium,
    fontSize: 13.5,
    textAlign: 'center',
  },
});
