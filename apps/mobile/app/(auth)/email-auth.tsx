import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX  = /^[a-zA-Z\u00C0-\u024F\u0600-\u06FF\u0750-\u077F '-]+$/;

type AuthStep = 'EMAIL' | 'NAME';

export default function EmailAuthScreen() {
  const router = useRouter();
  const { checkEmailStatus, requestOtp, isLoading } = useAuth();

  const [step, setStep]            = useState<AuthStep>('EMAIL');
  const [email, setEmail]          = useState('');
  const [firstName, setFirstName]  = useState('');
  const [surname, setSurname]      = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const surnameRef = useRef<TextInput | null>(null);

  // ── Step 1: Submit Email ONLY ──────────────────────────────────────────
  const handleEmailSubmit = async () => {
    const em = email.trim().toLowerCase();
    if (!em) {
      setLocalError('Please enter your email address.');
      return;
    }
    if (!EMAIL_REGEX.test(em)) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    setLocalError(null);

    // Check account status
    const status = await checkEmailStatus(em);

    if (status.exists) {
      // Returning Email User: OTP has already been sent
      router.push({
        pathname: '/(auth)/otp',
        params:   { email: em },
      });
    } else {
      // New Email User: Move to name collection step
      setStep('NAME');
    }
  };

  // ── Step 2: Submit Names for New User ──────────────────────────────────
  const handleNameSubmit = async () => {
    const fn = firstName.trim();
    const sn = surname.trim();
    const em = email.trim().toLowerCase();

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

    const fullName = `${fn} ${sn}`;
    const ok = await requestOtp(em, fullName);
    if (ok) {
      router.push({
        pathname: '/(auth)/otp',
        params:   { email: em, name: fullName },
      });
    } else {
      setLocalError('Failed to send verification code. Please try again.');
    }
  };

  const handleBack = () => {
    if (step === 'NAME') {
      setStep('EMAIL');
      setLocalError(null);
    } else {
      router.back();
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
            {/* Back */}
            <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
              <Ionicons name="arrow-back" size={22} color={colors.white} />
            </TouchableOpacity>

            {/* Brand / Heading */}
            <View style={styles.brand}>
              <Logo size={56} showText={false} />
              <Text style={styles.heading}>
                {step === 'EMAIL' ? 'Continue with Email' : 'Complete your profile'}
              </Text>
              <Text style={styles.subheading}>
                {step === 'EMAIL'
                  ? 'Enter your email address to sign in or create an account.'
                  : 'Enter your first name and surname for your MIZAN profile.'}
              </Text>
            </View>

            {/* Card */}
            <View style={styles.card}>
              {localError ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={18} color="#F87171" />
                  <Text style={styles.errorText}>{localError}</Text>
                </View>
              ) : null}

              {step === 'EMAIL' ? (
                /* ── EMAIL ONLY SCREEN (Spec §5) ── */
                <>
                  <Input
                    label="Email Address"
                    value={email}
                    onChangeText={(v) => { setEmail(v); setLocalError(null); }}
                    placeholder="your@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={handleEmailSubmit}
                  />

                  <View style={styles.infoBox}>
                    <Ionicons name="shield-checkmark-outline" size={14} color={colors.secondary} />
                    <Text style={styles.infoText}>
                      No password needed. We will send a secure 6-digit code to verify your email.
                    </Text>
                  </View>

                  <Button
                    title="Continue"
                    onPress={handleEmailSubmit}
                    loading={isLoading}
                    style={styles.sendBtn}
                  />
                </>
              ) : (
                /* ── NEW USER NAME SCREEN (Spec §7) ── */
                <>
                  {/* Confirmed Email Indicator */}
                  <View style={styles.emailBadge}>
                    <Ionicons name="mail-outline" size={14} color={colors.secondary} />
                    <Text style={styles.emailBadgeText}>{email}</Text>
                  </View>

                  <View style={styles.fieldGap} />

                  {/* First Name */}
                  <Input
                    label="First Name"
                    value={firstName}
                    onChangeText={(v) => { setFirstName(v); setLocalError(null); }}
                    placeholder="e.g. Muhammad"
                    autoCapitalize="words"
                    autoFocus
                    returnKeyType="next"
                    onSubmitEditing={() => surnameRef.current?.focus()}
                  />

                  <View style={styles.fieldGap} />

                  {/* Surname */}
                  <Input
                    label="Surname"
                    value={surname}
                    onChangeText={(v) => { setSurname(v); setLocalError(null); }}
                    placeholder="e.g. Ibrahim"
                    autoCapitalize="words"
                    returnKeyType="done"
                    onSubmitEditing={handleNameSubmit}
                  />

                  <View style={styles.fieldGap} />

                  <Button
                    title="Send Verification Code"
                    onPress={handleNameSubmit}
                    loading={isLoading}
                    style={styles.sendBtn}
                  />
                </>
              )}
            </View>

            {/* Footer link */}
            <TouchableOpacity style={styles.footerRow} onPress={() => router.back()}>
              <Text style={styles.footerText}>Back to options</Text>
            </TouchableOpacity>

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
    paddingTop:        spacing.sm,
    paddingBottom:     spacing.xxl,
  },
  backBtn: {
    alignSelf:  'flex-start',
    padding:    spacing.sm,
    marginLeft: -spacing.xs,
    marginTop:  spacing.xs,
  },
  brand: {
    alignItems:   'center',
    marginTop:    spacing.lg,
    marginBottom: spacing.xl,
  },
  heading: {
    fontFamily:   typography.heading,
    fontSize:     26,
    color:        colors.white,
    marginTop:    spacing.md,
    marginBottom: 6,
    textAlign:    'center',
  },
  subheading: {
    fontFamily: typography.body,
    fontSize:   14,
    color:      colors.textSecondary,
    textAlign:  'center',
    lineHeight: 21,
  },
  card: {
    backgroundColor: 'rgba(15,45,25,0.7)',
    borderRadius:    borderRadius.xl ?? 20,
    borderWidth:     1,
    borderColor:     colors.border,
    padding:         spacing.lg,
    marginBottom:    spacing.lg,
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
  },
  emailBadgeText: {
    fontFamily: typography.bodySemiBold,
    fontSize:   13,
    color:      colors.secondary,
  },
  errorBox: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            8,
    backgroundColor: 'rgba(127,29,29,0.4)',
    borderWidth:    1,
    borderColor:    '#7F1D1D',
    padding:        spacing.md,
    borderRadius:   borderRadius.md,
    marginBottom:   spacing.md,
  },
  errorText: {
    flex:       1,
    fontFamily: typography.body,
    fontSize:   13,
    color:      '#F87171',
  },
  fieldGap: { height: spacing.md },
  infoBox: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    gap:            6,
    marginTop:      spacing.md,
    marginBottom:   spacing.lg,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderRadius:   borderRadius.md,
    padding:        spacing.sm,
    borderWidth:    1,
    borderColor:    'rgba(201,168,76,0.2)',
  },
  infoText: {
    flex:       1,
    fontFamily: typography.body,
    fontSize:   12,
    color:      colors.secondaryLight ?? colors.secondary,
    lineHeight: 18,
  },
  sendBtn: { marginTop: 2 },
  footerRow: {
    flexDirection:  'row',
    justifyContent: 'center',
    alignItems:     'center',
    marginTop:      spacing.md,
  },
  footerText: {
    fontFamily: typography.body,
    fontSize:   13,
    color:      colors.textMuted,
  },
});

