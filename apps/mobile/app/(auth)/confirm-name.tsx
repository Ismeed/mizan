import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Logo } from '../../src/components/ui/Logo';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { useAuth } from '../../src/hooks/useAuth';
import { useAuthStore } from '../../src/stores/auth.store';
import { resolveGoogleFirstName, resolveGoogleFullName } from '../../src/services/auth.supabase.service';
import { profileService } from '../../src/services/profile.service';

const NAME_REGEX = /^[a-zA-Z\u00C0-\u024F\u0600-\u06FF\u0750-\u077F '-]+$/;

export default function ConfirmNameScreen() {
  const router = useRouter();
  const { googleName } = useLocalSearchParams<{ googleName?: string }>();

  const { confirmName, isLoading, error } = useAuth();
  const { session, user, profile }        = useAuthStore();

  const surnameRef = useRef<TextInput | null>(null);

  // Require an authenticated Supabase session
  useEffect(() => {
    if (!session || !user) {
      router.replace('/(auth)');
    }
  }, [session, user]);

  // Extract pre-filled values from Google metadata / user object
  const metaGiven  = user?.user_metadata?.given_name || user?.user_metadata?.first_name || '';
  const metaFamily = user?.user_metadata?.family_name || user?.user_metadata?.surname || user?.user_metadata?.last_name || '';
  
  const fullProposed = googleName || resolveGoogleFullName(user) || profile?.displayName || '';
  const initialFirst = metaGiven || resolveGoogleFirstName(user) || fullProposed.split(' ')[0] || profile?.firstName || '';
  const initialLast  = metaFamily || fullProposed.split(' ').slice(1).join(' ') || profile?.surname || '';

  const [firstName, setFirstName]   = useState(initialFirst);
  const [surname, setSurname]       = useState(initialLast);
  const [localError, setLocalError] = useState<string | null>(null);

  const email = user?.email ?? profile?.email ?? '';

  if (!session || !user) {
    return null;
  }

  const handleContinue = async () => {
    const fn = firstName.trim();
    const sn = surname.trim();

    if (!fn || fn.length < 2) {
      setLocalError('Please enter your first name (at least 2 characters).');
      return;
    }
    if (!NAME_REGEX.test(fn)) {
      setLocalError('First name contains invalid characters.');
      return;
    }
    if (!sn || sn.length < 2) {
      setLocalError('Please enter your surname (at least 2 characters).');
      return;
    }
    if (!NAME_REGEX.test(sn)) {
      setLocalError('Surname contains invalid characters.');
      return;
    }
    setLocalError(null);

    try {
      const updatedProfile = await profileService.updateNames(fn, sn);
      if (updatedProfile) {
        useAuthStore.getState().setProfile(updatedProfile);
      } else {
        await confirmName(`${fn} ${sn}`);
      }
      router.replace('/(auth)/onboarding');
    } catch (err: any) {
      setLocalError(err?.message ?? 'Failed to save name. Please try again.');
    }
  };

  return (
    <LinearGradient colors={['#0A1F14', '#0D2B1A', '#0F3320']} style={styles.gradient}>
      <SafeScreen edges={['top', 'bottom', 'left', 'right']} style={styles.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Brand */}
            <View style={styles.brand}>
              <Logo size={64} showText={false} />
              <Text style={styles.welcome}>Welcome to MIZAN</Text>
              <Text style={styles.subtext}>
                We use your name for greetings, reports,{'\n'}
                notifications, and personalised experiences.
              </Text>
            </View>

            {/* Card */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Confirm Your Name</Text>

              {(localError ?? error) ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{localError ?? error}</Text>
                </View>
              ) : null}

              {/* Read-only Google Email Badge */}
              {email ? (
                <View style={styles.emailBadge}>
                  <Ionicons name="mail-outline" size={14} color={colors.secondary} />
                  <Text style={styles.emailBadgeText}>{email}</Text>
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              ) : null}

              <View style={styles.fieldGap} />

              {/* First Name (Editable) */}
              <Input
                label="First Name"
                value={firstName}
                onChangeText={(v) => { setFirstName(v); setLocalError(null); }}
                placeholder="e.g. Muhammad"
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={() => surnameRef.current?.focus()}
              />

              <View style={styles.fieldGap} />

              {/* Surname (Editable) */}
              <Input
                label="Surname"
                value={surname}
                onChangeText={(v) => { setSurname(v); setLocalError(null); }}
                placeholder="e.g. Ibrahim"
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={handleContinue}
              />

              <Text style={styles.hint}>
                You can update this later in Profile Settings.
              </Text>

              <Button
                title="Continue"
                onPress={handleContinue}
                loading={isLoading}
                style={styles.continueBtn}
              />
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeScreen>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe:     { flex: 1, backgroundColor: 'transparent' },
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop:        spacing.xxl,
    paddingBottom:     spacing.xxl,
  },
  brand: {
    alignItems:   'center',
    marginBottom: spacing.xxl,
  },
  welcome: {
    fontFamily:   typography.heading,
    fontSize:     26,
    color:        colors.white,
    marginTop:    spacing.lg,
    marginBottom: spacing.sm,
    textAlign:    'center',
  },
  subtext: {
    fontFamily: typography.body,
    fontSize:   14,
    color:      colors.textSecondary,
    textAlign:  'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: 'rgba(15,45,25,0.7)',
    borderRadius:    borderRadius.xl ?? 20,
    borderWidth:     1,
    borderColor:     colors.border,
    padding:         spacing.lg,
  },
  cardLabel: {
    fontFamily:   typography.bodySemiBold,
    fontSize:     13,
    color:        colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  emailBadge: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             spacing.xs,
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderRadius:    borderRadius.md,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderWidth:     1,
    borderColor:     'rgba(201,168,76,0.25)',
    marginBottom:    spacing.xs,
  },
  emailBadgeText: {
    flex:       1,
    fontFamily: typography.bodySemiBold,
    fontSize:   13,
    color:      colors.secondary,
  },
  verifiedText: {
    fontFamily: typography.body,
    fontSize:   11,
    color:      colors.textMuted,
  },
  fieldGap: { height: spacing.sm },
  errorBox: {
    backgroundColor: 'rgba(127,29,29,0.35)',
    borderWidth:    1,
    borderColor:    '#7F1D1D',
    padding:        spacing.sm,
    borderRadius:   borderRadius.sm,
    marginBottom:   spacing.md,
  },
  errorText: {
    fontFamily: typography.body,
    fontSize:   13,
    color:      '#F87171',
  },
  hint: {
    fontFamily:  typography.body,
    fontSize:    12,
    color:       colors.textMuted,
    marginTop:   spacing.md,
    marginBottom: spacing.lg,
    textAlign:   'center',
  },
  continueBtn: { marginTop: 2 },
});
