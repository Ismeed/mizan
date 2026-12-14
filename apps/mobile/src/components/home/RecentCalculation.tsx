import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MizanIcon } from '../ui/MizanIcon';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing, borderRadius } from '../../constants/spacing';

interface RecentCalculationProps {
  type: 'inheritance' | 'zakat';
  title: string;
  date: string;
  amount: string;
  onPress: () => void;
}

export const RecentCalculation: React.FC<RecentCalculationProps> = ({
  type,
  title,
  date,
  amount,
  onPress,
}) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={styles.container}>
      <View style={styles.leftContent}>
        <View style={styles.iconContainer}>
          <MizanIcon
            name={type === 'inheritance' ? 'heritage' : 'zakat-vault'}
            size={20}
            color={colors.primary}
            accentColor={colors.secondary}
            duotone
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.date}>{date}</Text>
        </View>
      </View>
      <View style={styles.rightContent}>
        <Text style={styles.amount}>{amount}</Text>
        <MizanIcon name="chevron-right" size={16} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.emeraldTint,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  textContainer: {
    justifyContent: 'center',
  },
  title: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  date: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textMuted,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amount: {
    fontFamily: typography.bodyBold,
    fontSize: 14,
    color: colors.goldText,
    marginRight: spacing.sm,
  },
});
