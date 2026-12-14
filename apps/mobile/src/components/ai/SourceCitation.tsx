import React from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MizanIcon } from '../ui/MizanIcon';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing, borderRadius } from '../../constants/spacing';

interface SourceCitationProps {
  source: string;
  reference: string;
  onPress?: () => void;
}

export const SourceCitation: React.FC<SourceCitationProps> = ({ source, reference, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.75 : 1}
      onPress={onPress}
      style={styles.container}
      disabled={!onPress}
    >
      <MizanIcon name="scripture" size={13} color={colors.goldText} accentColor={colors.secondary} />
      <Text style={styles.text}>
        {source}: <Text style={styles.reference}>{reference}</Text>
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.goldTint,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
    marginTop: 4,
    marginBottom: 4,
    marginLeft: 40,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  text: {
    fontFamily: typography.body,
    fontSize: 11,
    color: colors.textSecondary,
  },
  reference: {
    fontFamily: typography.bodySemiBold,
    color: colors.goldText,
  },
});
