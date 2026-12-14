import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Image,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Golden particle positions — fixed, subtle, scattered
const PARTICLES = [
  { top: '15%', left: '8%',  size: 3,  opacity: 0.35 },
  { top: '22%', left: '88%', size: 2,  opacity: 0.28 },
  { top: '30%', left: '15%', size: 1.5,opacity: 0.20 },
  { top: '42%', left: '92%', size: 2.5,opacity: 0.30 },
  { top: '55%', left: '5%',  size: 2,  opacity: 0.22 },
  { top: '62%', left: '78%', size: 3,  opacity: 0.18 },
  { top: '70%', left: '20%', size: 1.5,opacity: 0.20 },
  { top: '78%', left: '85%', size: 2,  opacity: 0.15 },
  { top: '18%', left: '50%', size: 1.5,opacity: 0.18 },
  { top: '48%', left: '45%', size: 1,  opacity: 0.12 },
];

export default function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Animation values
  const logoOpacity  = useRef(new Animated.Value(0)).current;
  const logoScale    = useRef(new Animated.Value(0.92)).current;
  const textOpacity  = useRef(new Animated.Value(0)).current;
  const glowOpacity  = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    StatusBar.setHidden(true);

    // 1) Logo fade + scale (0 → 1, 0.92 → 1.0) over 600ms
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // 2) Text fades in 300ms after logo starts
    Animated.timing(textOpacity, {
      toValue: 1,
      duration: 500,
      delay: 300,
      useNativeDriver: true,
    }).start();

    // 3) After 2.5 seconds, fade entire screen out before navigating
    const timer = setTimeout(() => {
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        StatusBar.setHidden(false);
        // Transition to Dashboard — AuthGuard ensures only authenticated
        // users with completed onboarding reach /(tabs)
        router.replace('/(tabs)');
      });
    }, 2500);

    return () => {
      clearTimeout(timer);
      StatusBar.setHidden(false);
    };
  }, []);

  const logoSize = Math.min(SCREEN_WIDTH * 0.62, 260);

  return (
    <Animated.View style={[styles.root, { opacity: screenOpacity }]}>
      {/* ── Background gradient (very dark emerald → rich green → darker) ── */}
      <LinearGradient
        colors={['#FFFFFF', '#F7F9F7', '#F2F7F4', '#EAF3EE']}
        locations={[0, 0.35, 0.70, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Radial glow behind logo (centered, slightly above middle) ── */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.radialGlow,
          {
            opacity: Animated.multiply(glowOpacity, 0.35),
            width: SCREEN_WIDTH * 1.1,
            height: SCREEN_WIDTH * 1.1,
            borderRadius: SCREEN_WIDTH * 0.55,
            top: SCREEN_HEIGHT * 0.12,
            left: -(SCREEN_WIDTH * 0.05),
          },
        ]}
      />

      {/* ── Golden particles ── */}
      {PARTICLES.map((p, i) => (
        <View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: p.top as any,
            left: p.left as any,
            width: p.size,
            height: p.size,
            borderRadius: p.size / 2,
            backgroundColor: '#C89B2B',
            opacity: p.opacity * 0.65,
          }}
        />
      ))}

      {/* ── Main content ── */}
      <View style={styles.content}>

        {/* ── Logo container ── */}
        <Animated.View
          style={[
            styles.logoWrapper,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
              width: logoSize,
              height: logoSize,
            },
          ]}
        >
          {/* Soft glow halo behind logo */}
          <View style={[styles.logoGlow, { width: logoSize * 1.3, height: logoSize * 1.3, borderRadius: logoSize * 0.65, top: -(logoSize * 0.15), left: -(logoSize * 0.15) }]} />

          <Image
            source={require('../../assets/logo.png')}
            style={{ width: logoSize, height: logoSize }}
            resizeMode="contain"
          />
        </Animated.View>

        {/* ── Text block (MIZAN + tagline) ── */}
        <Animated.View style={[styles.textBlock, { opacity: textOpacity }]}>
          <Text style={styles.appName}>MIZAN</Text>
          <Text style={styles.tagline}>JUSTICE IN EVERY CALCULATION</Text>
        </Animated.View>

      </View>

      {/* ── Mosque skyline at bottom ── */}
      <View style={styles.mosqueContainer} pointerEvents="none">
        <LinearGradient
          colors={['#F7F9F7', 'transparent']}
          locations={[0, 0.45]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <Image
          source={require('../../assets/mosque.png')}
          style={styles.mosqueImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['#F2F7F4', 'transparent']}
          locations={[0, 0.5]}
          style={[StyleSheet.absoluteFill, { zIndex: 2 }]}
          pointerEvents="none"
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F7F9F7',
  },

  radialGlow: {
    position: 'absolute',
    backgroundColor: '#EAF3EE',
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: SCREEN_HEIGHT * 0.16,
    paddingHorizontal: 24,
  },

  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#0F4C3A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 8,
  },
  logoGlow: {
    position: 'absolute',
    backgroundColor: '#EAF3EE',
    opacity: 0.7,
  },

  textBlock: {
    alignItems: 'center',
    marginTop: 20,
  },
  appName: {
    fontFamily: Platform.select({ ios: 'PlayfairDisplay_700Bold', android: 'PlayfairDisplay_700Bold', default: 'Georgia, serif' }),
    fontSize: 40,
    fontWeight: '700',
    color: '#0A2218',
    letterSpacing: 10,
    textAlign: 'center',
  },
  tagline: {
    fontFamily: Platform.select({ ios: 'Inter_600SemiBold', android: 'Inter_600SemiBold', default: 'sans-serif' }),
    fontSize: 11,
    fontWeight: '600',
    color: '#8C670C',
    letterSpacing: 3.2,
    textAlign: 'center',
    marginTop: 8,
  },

  mosqueContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.28,
    overflow: 'hidden',
  },
  mosqueImage: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: '100%',
    opacity: 0.08,
    tintColor: '#0F4C3A',
  },
});
