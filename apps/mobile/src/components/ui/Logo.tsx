import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';

export interface LogoProps {
  size?: 'small' | 'medium' | 'large' | number;
  showText?: boolean;
  textColor?: string;
  subtextColor?: string;
  markVariant?: 'emerald' | 'gold' | 'white';
  style?: ViewStyle;
  textStyle?: TextStyle;
  layout?: 'horizontal' | 'vertical';
}

export const Logo: React.FC<LogoProps> = ({
  size = 'medium',
  showText = false,
  textColor = colors.textPrimary,
  subtextColor = colors.goldText,
  markVariant = 'emerald',
  style,
  textStyle,
  layout = 'horizontal',
}) => {
  let dimension = 44;
  if (typeof size === 'number') {
    dimension = size;
  } else if (size === 'small') {
    dimension = 32;
  } else if (size === 'medium') {
    dimension = 44;
  } else if (size === 'large') {
    dimension = 78;
  }

  const badgeBg =
    markVariant === 'emerald'
      ? colors.primary
      : markVariant === 'gold'
      ? colors.secondary
      : colors.white;

  const scaleStroke =
    markVariant === 'emerald'
      ? colors.secondaryLight
      : markVariant === 'gold'
      ? colors.primaryDark
      : colors.primary;

  const starFill =
    markVariant === 'emerald'
      ? colors.secondary
      : markVariant === 'gold'
      ? colors.primaryDark
      : colors.secondary;

  return (
    <View style={[styles.container, layout === 'vertical' ? styles.vertical : styles.horizontal, style]}>
      <View
        style={[
          styles.crestWrap,
          {
            width: dimension,
            height: dimension,
            borderRadius: dimension * 0.28,
            backgroundColor: badgeBg,
            borderWidth: 1,
            borderColor: markVariant === 'white' ? colors.border : 'rgba(230, 197, 103, 0.35)',
          },
        ]}
      >
        <Svg width={dimension * 0.62} height={dimension * 0.62} viewBox="0 0 32 32" fill="none">
          {/* Subtle Khatam octagram outline */}
          <Rect
            x="6.5"
            y="6.5"
            width="19"
            height="19"
            rx="2.5"
            stroke={starFill}
            strokeOpacity={0.28}
            strokeWidth={1.1}
          />
          <Rect
            x="6.5"
            y="6.5"
            width="19"
            height="19"
            rx="2.5"
            transform="rotate(45 16 16)"
            stroke={starFill}
            strokeOpacity={0.28}
            strokeWidth={1.1}
          />
          {/* Architectural Mizan Balance Scales */}
          <Path
            d="M16 5.5V25.5M10.5 25.5H21.5M7 10.5H25"
            stroke={scaleStroke}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="16" cy="5.5" r="1.8" fill={starFill} />
          <Path
            d="M7 10.5L4.5 18C4.5 19.6 5.6 20.8 7 20.8C8.4 20.8 9.5 19.6 9.5 18L7 10.5Z"
            fill={starFill}
            fillOpacity={0.22}
            stroke={scaleStroke}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path
            d="M25 10.5L22.5 18C22.5 19.6 23.6 20.8 25 20.8C26.4 20.8 27.5 19.6 27.5 18L25 10.5Z"
            fill={starFill}
            fillOpacity={0.22}
            stroke={scaleStroke}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
      </View>

      {showText && (
        <View style={layout === 'vertical' ? styles.textContainerVertical : styles.textContainerHorizontal}>
          <Text style={[styles.title, { color: textColor, fontSize: Math.max(16, dimension * 0.36) }, textStyle]}>
            MIZAN
          </Text>
          <Text style={[styles.subtitle, { color: subtextColor, fontSize: Math.max(9, dimension * 0.14) }]}>
            JUSTICE IN EVERY CALCULATION
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  crestWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 4,
  },
  horizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  vertical: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
  },
  textContainerHorizontal: {
    justifyContent: 'center',
  },
  textContainerVertical: {
    alignItems: 'center',
  },
  title: {
    fontFamily: typography.heading,
    letterSpacing: 3.5,
  },
  subtitle: {
    fontFamily: typography.bodySemiBold,
    letterSpacing: 1.6,
    marginTop: 2,
  },
});
