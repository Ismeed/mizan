import { Platform } from 'react-native';

export const typography = {
  heading: Platform.select({
    ios: 'PlayfairDisplay_700Bold',
    android: 'PlayfairDisplay_700Bold',
    default: 'PlayfairDisplay_700Bold, Georgia, serif',
  })!,
  headingMedium: Platform.select({
    ios: 'PlayfairDisplay_600SemiBold',
    android: 'PlayfairDisplay_600SemiBold',
    default: 'PlayfairDisplay_600SemiBold, Georgia, serif',
  })!,
  body: Platform.select({
    ios: 'Inter_400Regular',
    android: 'Inter_400Regular',
    default: 'Inter_400Regular, -apple-system, BlinkMacSystemFont, sans-serif',
  })!,
  bodyMedium: Platform.select({
    ios: 'Inter_500Medium',
    android: 'Inter_500Medium',
    default: 'Inter_500Medium, -apple-system, BlinkMacSystemFont, sans-serif',
  })!,
  bodySemiBold: Platform.select({
    ios: 'Inter_600SemiBold',
    android: 'Inter_600SemiBold',
    default: 'Inter_600SemiBold, -apple-system, BlinkMacSystemFont, sans-serif',
  })!,
  bodyBold: Platform.select({
    ios: 'Inter_700Bold',
    android: 'Inter_700Bold',
    default: 'Inter_700Bold, -apple-system, BlinkMacSystemFont, sans-serif',
  })!,
  mono: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' })!,
  arabicMushaf: 'UthmanicHafs',
};
