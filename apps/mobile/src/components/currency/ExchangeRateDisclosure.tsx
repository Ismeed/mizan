import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';

interface ExchangeRateDisclosureProps {
  sourceCurrencyCode: string;
  targetCurrencyCode: string;
  rateValue: string;
  rateDate: string;
  providerName?: string;
  isEstimated?: boolean;
}

export const ExchangeRateDisclosure: React.FC<ExchangeRateDisclosureProps> = ({
  sourceCurrencyCode,
  targetCurrencyCode,
  rateValue,
  rateDate,
  providerName = 'Official Central Bank Source',
  isEstimated = false,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Exchange Rate Disclosure</Text>
        {isEstimated && <Text style={styles.badge}>ESTIMATED</Text>}
      </View>
      <Text style={styles.rateText}>
        1 {sourceCurrencyCode} = {rateValue} {targetCurrencyCode}
      </Text>
      <View style={styles.detailsRow}>
        <Text style={styles.detailLabel}>Valuation Date:</Text>
        <Text style={styles.detailValue}>{rateDate}</Text>
      </View>
      <View style={styles.detailsRow}>
        <Text style={styles.detailLabel}>Source Authority:</Text>
        <Text style={styles.detailValue}>{providerName}</Text>
      </View>
      <Text style={styles.disclaimer}>
        Currency conversion applies to monetary presentation only. Sharia fractions and obligations remain invariant.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cream,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderGold,
    borderLeftWidth: 4,
    borderLeftColor: colors.secondary,
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    color: colors.goldText,
    fontFamily: typography.bodyBold,
    fontSize: 13,
  },
  badge: {
    backgroundColor: colors.goldTint,
    color: colors.goldText,
    fontSize: 10,
    fontFamily: typography.bodyBold,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  rateText: {
    color: colors.textPrimary,
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    marginBottom: 8,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 12,
  },
  detailValue: {
    color: colors.textPrimary,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
  },
  disclaimer: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    marginTop: 6,
    lineHeight: 16,
  },
});
