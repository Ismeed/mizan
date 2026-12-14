import React from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing, borderRadius } from '../../constants/spacing';

interface QuickPromptProps {
  text: string;
  onPress: (text: string) => void;
}

export const QuickPrompt: React.FC<QuickPromptProps> = ({ text, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress(text)}
      style={styles.container}
    >
      <Text style={styles.text}>{text}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
    marginBottom: spacing.xs,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  text: {
    fontFamily: typography.bodyMedium,
    fontSize: 13,
    color: colors.primary,
  },
});
