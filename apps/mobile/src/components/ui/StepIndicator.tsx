import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing } from '../../constants/spacing';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  totalSteps,
  labels,
}) => {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        {steps.map((step, index) => {
          const isCompleted = step < currentStep;
          const isActive = step === currentStep;

          return (
            <React.Fragment key={step}>
              <View
                style={[
                  styles.stepCircle,
                  isCompleted && styles.completedCircle,
                  isActive && styles.activeCircle,
                ]}
              >
                <Text
                  style={[
                    styles.stepText,
                    isCompleted && styles.completedText,
                    isActive && styles.activeText,
                  ]}
                >
                  {step}
                </Text>
              </View>

              {index < totalSteps - 1 && (
                <View
                  style={[
                    styles.line,
                    isCompleted && styles.completedLine,
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>

      {labels && labels.length === totalSteps && (
        <View style={styles.labelsContainer}>
          {labels.map((label, index) => (
            <Text
              key={index}
              style={[
                styles.label,
                index + 1 === currentStep && styles.activeLabel,
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  activeCircle: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  completedCircle: {
    borderColor: colors.secondary,
    backgroundColor: colors.goldTint,
  },
  stepText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    color: colors.textMuted,
  },
  activeText: {
    color: colors.white,
  },
  completedText: {
    color: colors.goldText,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: spacing.xs,
  },
  completedLine: {
    backgroundColor: colors.secondary,
  },
  labelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  label: {
    fontFamily: typography.body,
    fontSize: 11,
    color: colors.textMuted,
  },
  activeLabel: {
    fontFamily: typography.bodySemiBold,
    color: colors.primary,
  },
});
