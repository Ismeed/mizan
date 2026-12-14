import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { borderRadius, spacing } from '../../constants/spacing';

export type BadgeVariant = 'default' | 'premium' | 'success' | 'warning' | 'error';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'default', style, textStyle }) => {
  const getStyles = () => {
    switch (variant) {
      case 'premium':
        return {
          container: { backgroundColor: colors.goldTint, borderWidth: 1, borderColor: colors.borderGold },
          text: { color: colors.goldText },
        };
      case 'success':
        return {
          container: { backgroundColor: colors.success },
          text: { color: colors.white },
        };
      case 'warning':
        return {
          container: { backgroundColor: colors.warningTint, borderWidth: 1, borderColor: colors.borderGold },
          text: { color: colors.warning },
        };
      case 'error':
        return {
          container: { backgroundColor: colors.error },
          text: { color: colors.white },
        };
      case 'default':
      default:
        return {
          container: { backgroundColor: colors.emeraldTint, borderWidth: 1, borderColor: colors.border },
          text: { color: colors.primary },
        };
    }
  };

  const badgeStyles = getStyles();

  return (
    <View style={[styles.container, badgeStyles.container, style]}>
      <Text style={[styles.text, badgeStyles.text, textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: typography.bodySemiBold,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
