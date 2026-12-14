import { Tabs } from 'expo-router';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { View, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MizanIcon } from '../../src/components/ui/MizanIcon';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 10 : 14);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            height: 64 + bottomInset,
            paddingBottom: bottomInset,
          },
        ],
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <MizanIcon
              name="home"
              size={22}
              color={color}
              accentColor={colors.secondary}
              duotone={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color, focused }) => (
            <MizanIcon
              name="history"
              size={22}
              color={color}
              accentColor={colors.secondary}
              duotone={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="ai-assistant"
        options={{
          title: 'MIZAN AI',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.aiOrb, focused && styles.aiOrbActive]}>
              <MizanIcon
                name="ai-star"
                size={21}
                color={focused ? colors.primaryDark : colors.secondaryLight}
                accentColor={focused ? colors.primaryDark : colors.secondary}
                duotone
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: 'Scripture',
          tabBarIcon: ({ color, focused }) => (
            <MizanIcon
              name="scripture"
              size={22}
              color={color}
              accentColor={colors.secondary}
              duotone={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <MizanIcon
              name="profile"
              size={22}
              color={color}
              accentColor={colors.secondary}
              duotone={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 8,
  },
  tabLabel: {
    fontFamily: typography.bodySemiBold,
    fontSize: 10.5,
    marginTop: 4,
  },
  aiOrb: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -18,
    borderWidth: 3.5,
    borderColor: colors.surface,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  aiOrbActive: {
    backgroundColor: colors.secondary,
  },
});
