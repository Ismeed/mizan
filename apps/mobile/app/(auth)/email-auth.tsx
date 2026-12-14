import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MizanIcon } from '../../src/components/ui/MizanIcon';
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

    const status = await checkEmailStatus(em);

    if (status.exists) {
      router.push({
        pathname: '/(auth)/otp',
        params:   { email: em },
      });
    } else {
      setStep('NAME');
    }
  };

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
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <MizanIcon name="arrow-left" size={20} color={colors.primary} />
          </TouchableOpacity>

          <View style={styles.brand}>
            <Logo size={56} showText={false} markVariant="emerald" />
            <Text style={styles.heading}>
              {step === 'EMAIL' ? 'Continue with Email' : 'Complete your profile'}
            </Text>
            <Text style={styles.subheading}>
              {step === 'EMAIL'
                ? 'Enter your email address to sign in or create an account.'
                : 'Enter your first name and surname for your MIZAN profile.'}
            </Text>
          </View>

          <View style={styles.card}>
            {localError ? (
              <View style={styles.errorBox}>
                <MizanIcon name="info" size={18} color={colors.error} />
                <Text style={styles.errorText}>{localError}</Text>
              </View>
            ) : null}

            {step === 'EMAIL' ? (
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
                  <MizanIcon name="shield" size={15} color={colors.goldText} accentColor={colors.secondary} />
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
              <>
                <View style={styles.emailBadge}>
                  <MizanIcon name="mail" size={14} color={colors.goldText} accentColor={colors.secondary} />
                  <Text style={styles.emailBadgeText}>{email}</Text>
                </View>

                <View style={styles.fieldGap} />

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

          <TouchableOpacity style={styles.footerRow} onPress={() => router.back()}>
            <Text style={styles.footerText}>Back to options</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  brand: {
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  heading: {
    fontFamily: typography.heading,
    fontSize: 26,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: 6,
    textAlign: 'center',
  },
  subheading: {
    fontFamily: typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  emailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.goldTint,
    borderRadius: borderRadius.md,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  emailBadgeText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.goldText,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.errorTint,
    borderWidth: 1,
    borderColor: colors.error,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    fontFamily: typography.body,
    fontSize: 13,
    color: colors.error,
  },
  fieldGap: { height: spacing.md },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    backgroundColor: colors.goldTint,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  infoText: {
    flex: 1,
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.goldText,
    lineHeight: 18,
  },
  sendBtn: { marginTop: 2 },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  footerText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.primary,
  },
});

