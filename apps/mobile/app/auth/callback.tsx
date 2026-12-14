import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { LinearGradient } from 'expo-linear-gradient';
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
 * if the OS routes the redirect Intent directly to Expo Router instead of
 * returning it exclusively through `WebBrowser.openAuthSessionAsync`.
 */
export default function OAuthCallbackScreen() {
  const router = useRouter();
  const [statusText, setStatusText] = useState('Completing Google sign-in...');

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        // Give `WebBrowser.openAuthSessionAsync` a brief window to consume the
        // session directly if it is already handling the same callback.
        await new Promise((r) => setTimeout(r, 350));
        if (!active) return;

        const existing = await supabase.auth.getSession();
        if (existing.data.session) {
          const restored = await authSupabaseService.restoreSession();
          if (!active) return;
          if (restored) {
            useAuthStore.getState().setSession(restored.session, restored.profile);
            if (restored.profile?.onboardingCompleted) {
              router.replace('/(tabs)');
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
              router.replace('/(tabs)');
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
    <LinearGradient colors={['#0A1F14', '#0D2B1A', '#0F3320']} style={styles.container}>
      <View style={styles.inner}>
        <ActivityIndicator size="large" color={colors.secondary} />
        <Text style={styles.text}>{statusText}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inner: {
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 32,
  },
  text: {
    color: colors.white,
    fontFamily: typography.bodySemiBold,
    fontSize: 15,
    textAlign: 'center',
  },
});
