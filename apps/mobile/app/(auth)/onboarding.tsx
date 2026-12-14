import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Animated, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MizanIcon, MizanIconName } from '../../src/components/ui/MizanIcon';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { useAuth } from '../../src/hooks/useAuth';
import { useSettingsStore, MadhhabCode, CurrencyCode, LanguageCode } from '../../src/stores/settings.store';

const { width } = Dimensions.get('window');

const STEPS = [
  {
    id:      'language',
    title:   'Choose Language',
    icon:    'globe' as MizanIconName,
    desc:    'Select your preferred language for MIZAN.',
    options: [
      { label: 'English',  value: 'en', badge: 'EN' },
      { label: 'العربية',  value: 'ar', badge: 'AR' },
      { label: 'Hausa',    value: 'ha', badge: 'HA' },
      { label: 'Français', value: 'fr', badge: 'FR' },
      { label: 'Swahili',  value: 'sw', badge: 'SW' },
    ],
  },
  {
    id:      'madhhab',
    title:   'Preferred Madhhab',
    icon:    'madhhab-book' as MizanIconName,
    desc:    'Select your school of Islamic jurisprudence for calculations.',
    options: [
      { label: 'Hanafi',   value: 'HANAFI',  badge: 'HF' },
      { label: 'Maliki',   value: 'MALIKI',  badge: 'MK' },
      { label: "Shafi'i",  value: 'SHAFII',  badge: 'SF' },
      { label: 'Hanbali',  value: 'HANBALI', badge: 'HB' },
      { label: "Ja'fari",  value: 'JAFARI',  badge: 'JF' },
    ],
  },
  {
    id:      'currency',
    title:   'Default Currency',
    icon:    'currency' as MizanIconName,
    desc:    'All calculations will use this currency by default.',
    options: [
      { label: 'NGN — Nigerian Naira', value: 'NGN', badge: '₦' },
      { label: 'USD — US Dollar',      value: 'USD', badge: '$' },
      { label: 'GBP — British Pound',  value: 'GBP', badge: '£' },
      { label: 'EUR — Euro',           value: 'EUR', badge: '€' },
      { label: 'SAR — Saudi Riyal',    value: 'SAR', badge: '﷼' },
      { label: 'AED — UAE Dirham',     value: 'AED', badge: 'د.إ' },
    ],
  },
  {
    id:      'notifications',
    title:   'Stay Reminded',
    icon:    'bell' as MizanIconName,
    desc:    'Get helpful Zakat and daily worship reminders throughout the year.',
    options: [
      { label: 'Enable Notifications', value: 'yes',   badge: 'ON' },
      { label: 'Maybe Later',          value: 'later', badge: 'OFF' },
    ],
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding, isLoading } = useAuth();

  const [step,       setStep]       = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({
    language: 'en', madhhab: 'MALIKI', currency: 'NGN', notifications: 'yes',
  });
  const slideAnim = useRef(new Animated.Value(0)).current;

  const currentStep = STEPS[step];
  const isLast      = step === STEPS.length - 1;

  const animateNext = (dir: 1 | -1) => {
    Animated.timing(slideAnim, {
      toValue:         dir * -width,
      duration:        240,
      useNativeDriver: true,
    }).start(() => {
      slideAnim.setValue(dir * width);
      Animated.timing(slideAnim, {
        toValue:         0,
        duration:        240,
        useNativeDriver: true,
      }).start();
    });
  };

  const handleSelect = (value: string) => {
    setSelections(prev => ({ ...prev, [currentStep.id]: value }));
  };

  const handleNext = () => {
    if (!isLast) {
      animateNext(1);
      setStep(s => s + 1);
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    if (!isLast) {
      animateNext(1);
      setStep(s => s + 1);
    } else {
      handleFinish();
    }
  };

  const handleBack = () => {
    if (step > 0) {
      animateNext(-1);
      setStep(s => s - 1);
    }
  };

  const requestOSNotifications = async () => {
    try {
      // @ts-ignore
      const Notifications = require('expo-notifications');
      if (Notifications && typeof Notifications.requestPermissionsAsync === 'function') {
        await Notifications.requestPermissionsAsync();
      }
    } catch {
      // Non-fatal
    }
  };

  const handleFinish = async () => {
    if (selections.notifications === 'yes') {
      await requestOSNotifications();
    }

    const settings = useSettingsStore.getState();
    if (selections.language) {
      await settings.setLanguage(selections.language as LanguageCode).catch(() => {});
    }
    if (selections.madhhab) {
      await settings.setMadhhab(selections.madhhab as MadhhabCode).catch(() => {});
    }
    if (selections.currency) {
      await settings.setCurrency(selections.currency as CurrencyCode).catch(() => {});
    }

    await completeOnboarding({
      language:      selections.language,
      madhhab:       selections.madhhab,
      currency:      selections.currency,
      notifications: selections.notifications === 'yes',
    });
    router.replace('/(auth)/splash');
  };

  return (
    <SafeScreen edges={['top', 'bottom', 'left', 'right']} style={styles.safe}>
      {/* Header row */}
      <View style={styles.header}>
        {step > 0 ? (
          <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
            <MizanIcon name="arrow-left" size={20} color={colors.primary} />
          </TouchableOpacity>
        ) : <View style={styles.backPlaceholder} />}

        <View style={styles.dotsRow}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === step && styles.dotActive]}
            />
          ))}
        </View>

        <TouchableOpacity onPress={handleSkip} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Step content */}
      <Animated.View style={[styles.stepContent, { transform: [{ translateX: slideAnim }] }]}>
        <View style={styles.iconCircle}>
          <MizanIcon name={currentStep.icon} size={30} color={colors.primary} accentColor={colors.secondary} duotone />
        </View>

        <Text style={styles.stepTitle}>{currentStep.title}</Text>
        <Text style={styles.stepDesc}>{currentStep.desc}</Text>

        <ScrollView
          style={styles.optionsList}
          contentContainerStyle={styles.optionsContent}
          showsVerticalScrollIndicator={false}
        >
          {currentStep.options.map((opt) => {
            const selected = selections[currentStep.id] === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[styles.optionCard, selected && styles.optionSelected]}
                activeOpacity={0.8}
                onPress={() => handleSelect(opt.value)}
              >
                <View style={[styles.optionBadge, selected && styles.optionBadgeSelected]}>
                  <Text style={[styles.optionBadgeText, selected && styles.optionBadgeTextSelected]}>
                    {opt.badge}
                  </Text>
                </View>
                <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                  {opt.label}
                </Text>
                {selected && (
                  <View style={styles.checkCircle}>
                    <MizanIcon name="check" size={13} color={colors.white} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* Footer CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextBtn, isLoading && styles.nextBtnDisabled]}
          activeOpacity={0.86}
          onPress={handleNext}
          disabled={isLoading}
        >
          <Text style={styles.nextBtnText}>
            {isLast ? (isLoading ? 'Setting up…' : 'Finish & Enter MIZAN') : 'Continue'}
          </Text>
          {!isLoading && (
            <MizanIcon name={isLast ? 'ai-star' : 'arrow-right'} size={18} color={colors.secondaryLight} />
          )}
        </TouchableOpacity>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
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
  },
  backPlaceholder: { width: 40, height: 40 },
  dotsRow: { flexDirection: 'row', gap: 6 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 24,
  },
  skipBtn: { paddingHorizontal: spacing.xs, paddingVertical: 6 },
  skipText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    color: colors.textMuted,
  },

  stepContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: colors.goldTint,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    alignSelf: 'center',
    borderWidth: 1.2,
    borderColor: colors.borderGold,
  },
  stepTitle: {
    fontFamily: typography.heading,
    fontSize: 25,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
  },
  stepDesc: {
    fontFamily: typography.body,
    fontSize: 13.5,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  optionsList: { flex: 1 },
  optionsContent: { gap: spacing.sm, paddingBottom: spacing.md },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: 14,
    borderWidth: 1.2,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.emeraldTint,
  },
  optionBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionBadgeSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionBadgeText: {
    fontFamily: typography.bodyBold,
    fontSize: 12,
    color: colors.goldText,
  },
  optionBadgeTextSelected: {
    color: colors.secondaryLight,
  },
  optionLabel: {
    flex: 1,
    fontFamily: typography.bodySemiBold,
    fontSize: 15,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  optionLabelSelected: {
    color: colors.primary,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  nextBtnDisabled: { opacity: 0.7 },
  nextBtnText: {
    fontFamily: typography.bodyBold,
    fontSize: 15.5,
    color: colors.white,
  },
});

