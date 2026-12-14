import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';

interface MoneyInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  currencyCode: string;
  symbol?: string;
  error?: string;
  placeholder?: string;
}

export const MoneyInput: React.FC<MoneyInputProps> = ({
  label,
  value,
  onChangeText,
  currencyCode,
  symbol = '₦',
  error,
  placeholder = '0.00',
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, !!error && styles.inputWrapperError]}>
        <View style={styles.currencyBadge}>
          <Text style={styles.currencyBadgeText}>{symbol}</Text>
        </View>
        <TextInput
          style={styles.textInput}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.currencyCodeText}>{currencyCode}</Text>
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    color: colors.textSecondary,
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: 'hidden',
  },
  inputWrapperError: {
    borderColor: colors.error,
  },
  currencyBadge: {
    backgroundColor: colors.surfaceElevated,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencyBadgeText: {
    color: colors.goldText,
    fontFamily: typography.bodyBold,
    fontSize: 16,
  },
  textInput: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: typography.bodySemiBold,
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  currencyCodeText: {
    color: colors.textMuted,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    paddingRight: 14,
  },
  errorText: {
    color: colors.error,
    fontFamily: typography.body,
    fontSize: 12,
    marginTop: 4,
  },
});
