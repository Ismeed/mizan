import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableOpacity,
  Text,
  Keyboard,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Rect } from 'react-native-svg';
import { useLocalSearchParams } from 'expo-router';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { ChatBubble } from '../../src/components/ai/ChatBubble';
import { TypingIndicator } from '../../src/components/ai/TypingIndicator';
import { SourceCitation } from '../../src/components/ai/SourceCitation';
import { MizanIcon } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { useAI } from '../../src/hooks/useAI';
import { useSettingsStore } from '../../src/stores/settings.store';
import { MadhhabProvider } from '../../src/providers/madhhab.provider';

export default function AIAssistantScreen() {
  const { draft: incomingDraft } = useLocalSearchParams<{ draft?: string }>();
  const { messages, isTyping, sendMessage, clearHistory } = useAI();
  const madhhab = useSettingsStore((s) => s.madhhab);
  const madhhabLabel = MadhhabProvider.getDisplayName(madhhab);

  const [input, setInput] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const lastPrefilledDraft = useRef<string | null>(null);

  // Never auto-send! Only prefill the editable composer if the user navigated with a draft.
  useEffect(() => {
    if (incomingDraft && incomingDraft !== lastPrefilledDraft.current) {
      lastPrefilledDraft.current = incomingDraft;
      setInput(incomingDraft);
    }
  }, [incomingDraft]);

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  useEffect(() => {
    if (messages.length > 0 || isTyping) {
      scrollToBottom();
    }
  }, [messages.length, isTyping]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', scrollToBottom);
    return () => showSub.remove();
  }, []);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;
    setInput('');
    sendMessage(trimmed);
  };

  const hasConversation = messages.length > 0;

  return (
    <SafeScreen edges={['top', 'left', 'right']} style={styles.screen}>
      {/* ── Executive Top Bar with Live Active Status ── */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <View style={styles.topBarCrest}>
            <MizanIcon name="ai-star" size={18} color={colors.secondaryLight} accentColor={colors.secondary} duotone />
          </View>
          <View>
            <Text style={styles.topBarTitle}>MIZAN Islamic AI</Text>
            <View style={styles.statusRow}>
              <View style={styles.activeDot} />
              <Text style={styles.statusText}>Active · Grounded · {madhhabLabel}</Text>
            </View>
          </View>
        </View>

        {hasConversation && (
          <TouchableOpacity
            style={styles.newChatBtn}
            onPress={() => {
              clearHistory();
              setInput('');
            }}
            activeOpacity={0.75}
          >
            <MizanIcon name="refresh" size={14} color={colors.primary} />
            <Text style={styles.newChatText}>New</Text>
          </TouchableOpacity>
        )}
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {!hasConversation && !isTyping ? (
          /* ── Signature White / Emerald / Gold Studio Welcome Canvas ── */
          <ScrollView
            contentContainerStyle={styles.emptyContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <LinearGradient
              colors={['#08291E', '#0F4C3A', '#155C46']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroCard}
            >
              {/* Architectural Khatam Filigree */}
              <View style={styles.heroFiligree} pointerEvents="none">
                <Svg width={200} height={200} viewBox="0 0 200 200" fill="none">
                  <Circle cx="120" cy="70" r="68" stroke={colors.secondaryLight} strokeOpacity={0.14} strokeWidth={1.2} />
                  <Rect x="68" y="18" width="104" height="104" rx="14" stroke={colors.secondaryLight} strokeOpacity={0.14} strokeWidth={1.2} />
                  <Rect
                    x="68"
                    y="18"
                    width="104"
                    height="104"
                    rx="14"
                    transform="rotate(45 120 70)"
                    stroke={colors.secondaryLight}
                    strokeOpacity={0.14}
                    strokeWidth={1.2}
                  />
                </Svg>
              </View>

              <View style={styles.heroCrestRing}>
                <MizanIcon name="ai-star" size={28} color={colors.secondaryLight} accentColor={colors.secondary} duotone />
              </View>

              <Text style={styles.bismillah}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Text>
              <Text style={styles.heroTitle}>Your Grounded Islamic Companion</Text>
              <Text style={styles.heroSubtitle}>
                Ask freely in your own words. Every response is strictly backed by verified Qur&apos;anic text, canonical Hadith, and classical Fiqh — with zero fabrication.
              </Text>
            </LinearGradient>

            {/* ── Three Clean Capabilities (Informational — No Forced Prompts) ── */}
            <View style={styles.pillarsCard}>
              <View style={styles.pillarRow}>
                <View style={styles.pillarIcon}>
                  <MizanIcon name="quran" size={18} color={colors.primary} accentColor={colors.secondary} duotone />
                </View>
                <View style={styles.pillarBody}>
                  <Text style={styles.pillarTitle}>Live Qur&apos;an Verification</Text>
                  <Text style={styles.pillarDesc}>
                    Reference any Surah:Ayah (e.g. 2:255 or 9:60) for verbatim Uthmani Hafs &amp; translation.
                  </Text>
                </View>
              </View>

              <View style={styles.pillarDivider} />

              <View style={styles.pillarRow}>
                <View style={[styles.pillarIcon, styles.pillarIconGold]}>
                  <MizanIcon name="hadith" size={18} color={colors.goldText} accentColor={colors.secondary} duotone />
                </View>
                <View style={styles.pillarBody}>
                  <Text style={styles.pillarTitle}>Canonical Hadith Lookup</Text>
                  <Text style={styles.pillarDesc}>
                    Cite any of the Six Books by number (e.g. Bukhari 1, Muslim 2588) with grading.
                  </Text>
                </View>
              </View>

              <View style={styles.pillarDivider} />

              <View style={styles.pillarRow}>
                <View style={styles.pillarIcon}>
                  <MizanIcon name="shield" size={18} color={colors.primary} accentColor={colors.secondary} duotone />
                </View>
                <View style={styles.pillarBody}>
                  <Text style={styles.pillarTitle}>Zero-Hallucination Standard</Text>
                  <Text style={styles.pillarDesc}>
                    If a question falls outside verified primary sources, MIZAN transparently declines instead of guessing.
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.chatContainer}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <View style={styles.messageGroup}>
                <ChatBubble
                  message={item.content}
                  isUser={item.role === 'user'}
                  timestamp={new Date(item.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                />
                {item.sources && item.sources.length > 0 && (
                  <View style={styles.sourcesWrap}>
                    {item.sources.map((source: any, index: number) => (
                      <SourceCitation
                        key={index}
                        source={source.source}
                        reference={source.reference}
                      />
                    ))}
                  </View>
                )}
              </View>
            )}
            ListFooterComponent={() => (isTyping ? <TypingIndicator /> : null)}
          />
        )}

        {/* ── Elevated Floating Composer ── */}
        <View style={styles.composerOuter}>
          <View style={[styles.composerBox, inputFocused && styles.composerBoxFocused]}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Ask anything about Zakat, Qur'an, Hadith, or Adhkar..."
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={600}
              onFocus={() => {
                setInputFocused(true);
                scrollToBottom();
              }}
              onBlur={() => setInputFocused(false)}
            />
            {input.length > 0 && !isTyping && (
              <TouchableOpacity
                style={styles.clearInputBtn}
                onPress={() => setInput('')}
                accessibilityLabel="Clear message"
              >
                <MizanIcon name="close-circle" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!input.trim() || isTyping) && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              disabled={!input.trim() || isTyping}
              activeOpacity={0.85}
            >
              <MizanIcon
                name="send"
                size={18}
                color={input.trim() && !isTyping ? colors.white : colors.textMuted}
                accentColor={input.trim() && !isTyping ? colors.secondaryLight : colors.textMuted}
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.disclaimer}>
            Verified primary references only · Consult a qualified scholar for personal fatwas
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  topBarCrest: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primary,
    borderWidth: 1.2,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontFamily: typography.heading,
    fontSize: 17,
    color: colors.textPrimary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 1,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  statusText: {
    fontFamily: typography.bodyMedium,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.emeraldTint,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.primary + '26',
  },
  newChatText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
    color: colors.primary,
  },

  container: {
    flex: 1,
  },
  emptyContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  heroCard: {
    borderRadius: 24,
    padding: spacing.lg,
    overflow: 'hidden',
    alignItems: 'center',
    shadowColor: '#08291E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 5,
  },
  heroFiligree: {
    position: 'absolute',
    top: -20,
    right: -25,
  },
  heroCrestRing: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1.2,
    borderColor: colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  bismillah: {
    fontFamily: typography.arabicMushaf,
    fontSize: 20,
    color: colors.secondaryLight,
    marginBottom: 6,
    textAlign: 'center',
  },
  heroTitle: {
    fontFamily: typography.heading,
    fontSize: 21,
    color: colors.white,
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontFamily: typography.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.84)',
    textAlign: 'center',
  },

  pillarsCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  pillarRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 8,
  },
  pillarIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.emeraldTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarIconGold: {
    backgroundColor: colors.goldTint,
  },
  pillarBody: {
    flex: 1,
  },
  pillarTitle: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  pillarDesc: {
    fontFamily: typography.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  pillarDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 4,
  },

  chatContainer: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  messageGroup: {
    marginBottom: spacing.xs,
  },
  sourcesWrap: {
    marginBottom: spacing.sm,
  },

  composerOuter: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingTop: 10,
    paddingBottom: 6,
  },
  composerBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.background,
    borderWidth: 1.3,
    borderColor: colors.border,
    borderRadius: 24,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 6,
  },
  composerBoxFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 110,
    paddingTop: 8,
    paddingBottom: 8,
    fontFamily: typography.body,
    fontSize: 14.5,
    color: colors.textPrimary,
  },
  clearInputBtn: {
    paddingBottom: 10,
    paddingHorizontal: 2,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disclaimer: {
    fontFamily: typography.body,
    fontSize: 10.5,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 2,
  },
});
