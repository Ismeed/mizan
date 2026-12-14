import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MizanIcon, MizanIconName } from '../ui/MizanIcon';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing, borderRadius } from '../../constants/spacing';
import { Card } from '../ui/Card';

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: MizanIconName;
  onPress: () => void;
}

export const QuickActionCard: React.FC<QuickActionCardProps> = ({
  title,
  description,
  icon,
  onPress,
}) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.container}>
      <Card style={styles.card} withGoldBorder>
        <View style={styles.iconContainer}>
          <MizanIcon name={icon} size={24} color={colors.primary} accentColor={colors.secondary} duotone />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <View style={styles.footer}>
          <Text style={styles.actionText}>Calculate</Text>
          <MizanIcon name="arrow-right" size={16} color={colors.goldText} />
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
  card: {
    padding: spacing.md,
    height: 180,
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.emeraldTint,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: typography.headingMedium,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  description: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.goldText,
    marginRight: spacing.xs,
  },
});
