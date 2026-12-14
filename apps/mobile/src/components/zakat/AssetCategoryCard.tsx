import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MizanIcon, MizanIconName } from '../ui/MizanIcon';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing, borderRadius } from '../../constants/spacing';

interface AssetCategoryCardProps {
  title: string;
  icon: MizanIconName;
  selected: boolean;
  onPress: () => void;
}

export const AssetCategoryCard: React.FC<AssetCategoryCardProps> = ({
  title,
  icon,
  selected,
  onPress,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.container,
        selected && styles.selectedContainer,
      ]}
    >
      <View style={[styles.iconContainer, selected && styles.selectedIconContainer]}>
        <MizanIcon
          name={icon}
          size={24}
          color={selected ? colors.secondaryLight : colors.primary}
          accentColor={colors.secondary}
          duotone
        />
      </View>
      <Text style={[styles.title, selected && styles.selectedTitle]}>{title}</Text>
      {selected && (
        <View style={styles.checkIcon}>
          <MizanIcon name="check-circle" size={18} color={colors.primary} accentColor={colors.secondary} duotone />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: 1,
    position: 'relative',
  },
  selectedContainer: {
    borderColor: colors.primary,
    backgroundColor: colors.emeraldTint,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  selectedIconContainer: {
    backgroundColor: colors.primary,
  },
  title: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  selectedTitle: {
    color: colors.primary,
  },
  checkIcon: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
});
