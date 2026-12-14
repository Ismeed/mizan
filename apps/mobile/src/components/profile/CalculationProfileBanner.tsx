import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing, borderRadius } from '../../constants/spacing';
import { useSettingsStore } from '../../stores/settings.store';
import { usePreferencesStore } from '../../stores/preferences.store';
import { MizanIcon } from '../ui/MizanIcon';

interface Props {
  moduleName: 'MIRATH' | 'ZAKAT';
  onChangeRequested?: () => void;
}

export const CalculationProfileBanner: React.FC<Props> = ({ moduleName, onChangeRequested }) => {
  const { madhhab, currency, language } = useSettingsStore();
  const { overrideMadhhab, overrideCurrency, overrideLanguage } = usePreferencesStore();

  const effectiveMadhhab = overrideMadhhab || madhhab;
  const effectiveCurrency = overrideCurrency || currency;
  const effectiveLanguage = overrideLanguage || language;

  const isOverrideActive = !!(overrideMadhhab || overrideCurrency || overrideLanguage);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <View style={styles.iconPill}>
            <MizanIcon name="sliders" size={14} color={colors.primary} accentColor={colors.secondary} />
          </View>
          <Text style={styles.title}>Calculation Settings</Text>
        </View>
        {isOverrideActive ? (
          <View style={styles.overrideBadge}>
            <Text style={styles.overrideBadgeText}>Override Active</Text>
          </View>
        ) : (
          <View style={styles.modulePill}>
            <Text style={styles.modulePillText}>{moduleName}</Text>
          </View>
        )}
      </View>

      <View style={styles.settingsGrid}>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Madhhab</Text>
          <Text style={styles.settingValue}>{effectiveMadhhab}</Text>
        </View>

        <View style={styles.dividerV} />

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Currency</Text>
          <Text style={styles.settingValue}>{effectiveCurrency}</Text>
        </View>

        <View style={styles.dividerV} />

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Language</Text>
          <Text style={styles.settingValue}>{effectiveLanguage.toUpperCase()}</Text>
        </View>
      </View>

      {onChangeRequested && (
        <TouchableOpacity style={styles.changeButton} onPress={onChangeRequested} activeOpacity={0.75}>
          <Text style={styles.changeButtonText}>Change for this calculation</Text>
          <MizanIcon name="chevron-right" size={14} color={colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderGold,
    marginBottom: spacing.md,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconPill: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: colors.emeraldTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  modulePill: {
    backgroundColor: colors.goldTint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  modulePillText: {
    fontSize: 10,
    color: colors.goldText,
    fontFamily: typography.bodyBold,
    letterSpacing: 0.6,
  },
  overrideBadge: {
    backgroundColor: colors.goldTint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  overrideBadgeText: {
    fontSize: 10,
    color: colors.goldText,
    fontFamily: typography.bodySemiBold,
  },
  settingsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  settingItem: {
    flex: 1,
  },
  dividerV: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
    marginHorizontal: 10,
  },
  settingLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: typography.body,
  },
  settingValue: {
    fontSize: 13,
    color: colors.primary,
    fontFamily: typography.bodyBold,
    marginTop: 2,
  },
  changeButton: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  changeButtonText: {
    fontSize: 12,
    color: colors.primary,
    fontFamily: typography.bodySemiBold,
  },
});
