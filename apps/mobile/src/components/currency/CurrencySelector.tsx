import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { BASELINE_CURRENCY_REGISTRY, CurrencyDefinition } from '@mizan/shared';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { MizanIcon } from '../ui/MizanIcon';

interface CurrencySelectorProps {
  selectedCurrencyCode: string;
  onSelectCurrency: (currencyCode: string) => void;
  currencies?: CurrencyDefinition[];
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  selectedCurrencyCode,
  onSelectCurrency,
  currencies = BASELINE_CURRENCY_REGISTRY,
}) => {
  const renderItem = ({ item }: { item: CurrencyDefinition }) => {
    const isSelected = item.currencyCode === selectedCurrencyCode.toUpperCase();

    return (
      <TouchableOpacity
        style={[styles.itemContainer, isSelected && styles.itemSelected]}
        onPress={() => onSelectCurrency(item.currencyCode)}
        activeOpacity={0.75}
      >
        <View style={[styles.symbolBadge, isSelected && styles.symbolBadgeSelected]}>
          <Text style={[styles.symbolText, isSelected && styles.symbolTextSelected]}>
            {item.symbolMetadata.defaultSymbol}
          </Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.codeText}>{item.currencyCode}</Text>
          <Text style={styles.nameText}>{item.names['en']?.singular || item.currencyCode}</Text>
        </View>
        {isSelected && (
          <View style={styles.checkPill}>
            <MizanIcon name="check" size={14} color={colors.white} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={currencies}
        keyExtractor={(item) => item.currencyCode}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  itemSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.emeraldTint,
  },
  symbolBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  symbolBadgeSelected: {
    backgroundColor: colors.primary,
  },
  symbolText: {
    color: colors.goldText,
    fontFamily: typography.bodyBold,
    fontSize: 16,
  },
  symbolTextSelected: {
    color: colors.secondaryLight,
  },
  infoContainer: {
    flex: 1,
  },
  codeText: {
    color: colors.textPrimary,
    fontFamily: typography.bodySemiBold,
    fontSize: 15,
  },
  nameText: {
    color: colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  checkPill: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
