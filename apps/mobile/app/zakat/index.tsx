import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { MizanIcon, MizanIconName } from '../../src/components/ui/MizanIcon';
import { CalculationProfileBanner } from '../../src/components/profile/CalculationProfileBanner';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';

const WEALTH_TYPES: Array<{
  id: string;
  label: string;
  icon: MizanIconName;
  iconBg: string;
  iconColor: string;
  disabled?: boolean;
  subtitle?: string;
}> = [
  { id: 'cash', label: 'Cash & Savings', icon: 'cash', iconBg: colors.emeraldTint, iconColor: colors.primary },
  { id: 'gold', label: 'Gold & Silver', icon: 'gold', iconBg: colors.goldTint, iconColor: colors.goldText },
  { id: 'business', label: 'Business & Inventory', icon: 'business', iconBg: colors.emeraldTint, iconColor: colors.primary },
  { id: 'investments', label: 'Investments & Stocks', icon: 'investments', iconBg: colors.goldTint, iconColor: colors.goldText },
  { id: 'agriculture', label: 'Agriculture', icon: 'agriculture', iconBg: colors.emeraldTint, iconColor: colors.primary },
  { id: 'livestock', label: 'Livestock', icon: 'livestock', iconBg: colors.goldTint, iconColor: colors.goldText },
  { id: 'others', label: 'Others', icon: 'others', iconBg: colors.surfaceElevated, iconColor: colors.textSecondary },
  { id: 'crypto', label: 'Crypto', icon: 'crypto', iconBg: colors.surfaceElevated, iconColor: colors.textMuted, disabled: true, subtitle: 'Coming Soon' },
];

export default function ZakatIndexScreen() {
  const router = useRouter();
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const toggleType = (id: string) => {
    setSelectedTypes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (selectedTypes.length > 0) {
      router.push({
        pathname: '/zakat/details',
        params: { selectedTypes: selectedTypes.join(',') },
      });
    }
  };

  return (
    <SafeScreen edges={['top', 'bottom', 'left', 'right']}>
      <Header title="Zakat Calculator" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <CalculationProfileBanner moduleName="ZAKAT" />

        <View style={styles.header}>
          <Text style={styles.stepText}>Step 1 of 3</Text>
          <Text style={styles.title}>Select Wealth Types</Text>
          <Text style={styles.subtitle}>
            Choose the categories of wealth you hold to calculate your annual obligation.
          </Text>
        </View>

        <View style={styles.grid}>
          {WEALTH_TYPES.map((type) => {
            const isSelected = selectedTypes.includes(type.id);
            return (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.card,
                  isSelected && styles.cardSelected,
                  type.disabled && styles.cardDisabled,
                ]}
                onPress={() => !type.disabled && toggleType(type.id)}
                activeOpacity={type.disabled ? 1 : 0.78}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: isSelected ? colors.primary : type.iconBg },
                    ]}
                  >
                    <MizanIcon
                      name={type.icon}
                      size={22}
                      color={isSelected ? colors.secondaryLight : type.iconColor}
                      accentColor={colors.secondary}
                      duotone
                    />
                  </View>
                  {isSelected && (
                    <View style={styles.checkBadge}>
                      <MizanIcon name="check" size={13} color={colors.white} />
                    </View>
                  )}
                </View>

                <View style={styles.cardBody}>
                  <Text style={[styles.cardLabel, type.disabled && styles.textDisabled]}>
                    {type.label}
                  </Text>
                  {type.subtitle && <Text style={styles.cardSubtitle}>{type.subtitle}</Text>}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextButton, selectedTypes.length === 0 && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={selectedTypes.length === 0}
          activeOpacity={0.85}
        >
          <Text style={[styles.nextButtonText, selectedTypes.length === 0 && styles.nextButtonTextDisabled]}>
            Next: Enter Details
          </Text>
        </TouchableOpacity>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: 32,
  },
  header: {
    marginBottom: spacing.lg,
  },
  stepText: {
    fontFamily: typography.bodyBold,
    color: colors.goldText,
    fontSize: 11.5,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  title: {
    fontFamily: typography.heading,
    color: colors.textPrimary,
    fontSize: 25,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: typography.body,
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: 14,
    borderWidth: 1.2,
    borderColor: colors.border,
    minHeight: 126,
    justifyContent: 'space-between',
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.emeraldTint,
  },
  cardDisabled: {
    opacity: 0.65,
    backgroundColor: colors.surfaceElevated,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    marginTop: 12,
  },
  cardLabel: {
    fontFamily: typography.bodySemiBold,
    color: colors.textPrimary,
    fontSize: 14.5,
  },
  cardSubtitle: {
    fontFamily: typography.bodySemiBold,
    color: colors.goldText,
    fontSize: 11,
    marginTop: 2,
  },
  textDisabled: {
    color: colors.textMuted,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  nextButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nextButtonText: {
    fontFamily: typography.bodyBold,
    color: colors.white,
    fontSize: 15.5,
  },
  nextButtonTextDisabled: {
    color: colors.textMuted,
  },
});
