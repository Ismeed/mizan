import React, { useState, useRef, useEffect } from 'react';
import {
  View, StyleSheet, FlatList, KeyboardAvoidingView, Platform, TextInput, TouchableOpacity, Text, Keyboard,
} from 'react-native';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { ChatBubble } from '../../src/components/ai/ChatBubble';
import { TypingIndicator } from '../../src/components/ai/TypingIndicator';
import { SourceCitation } from '../../src/components/ai/SourceCitation';
import { QuickPrompt } from '../../src/components/ai/QuickPrompt';
import { MizanIcon } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { useLocalSearchParams } from 'expo-router';
import { useAI } from '../../src/hooks/useAI';

const QUICK_PROMPTS = [
  "What is the Nisab for gold and silver?",
  "Who are the 8 recipients of Zakat (9:60)?",
  "Is Zakat due on salary or rented property?",
  "Explain Ayat al-Kursi (2:255)",
  "Virtues of morning & after-prayer Adhkar",
  "How do I calculate Zakat in MIZAN?",
];

export default function AIAssistantScreen() {
  const { message: incomingMessage } = useLocalSearchParams<{ message?: string }>();
  const { messages, isTyping, sendMessage } = useAI();
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const lastHandledPrompt = useRef<string | null>(null);

  useEffect(() => {
    if (incomingMessage && incomingMessage !== lastHandledPrompt.current) {
      lastHandledPrompt.current = incomingMessage;
      sendMessage(incomingMessage);
    }
  }, [incomingMessage]);

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', scrollToBottom);
    return () => {
      showSub.remove();
    };
  }, []);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  };

  const handleQuickPrompt = (prompt: string) => {
    sendMessage(prompt);
  };

  return (
    <SafeScreen edges={['top', 'left', 'right']}>
      <Header
        title="MIZAN Islamic AI"
        showBack={false}
        rightElement={
          <View style={styles.aiHeaderBadge}>
            <MizanIcon name="ai-star" size={16} color={colors.primary} accentColor={colors.secondary} duotone />
          </View>
        }
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.chatContainer}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <View>
              <ChatBubble
                message={item.content}
                isUser={item.role === 'user'}
                timestamp={new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              />
              {item.sources && item.sources.map((source: any, index: number) => (
                <SourceCitation
                  key={index}
                  source={source.source}
                  reference={source.reference}
                />
              ))}
            </View>
          )}
          ListHeaderComponent={() => (
            <View style={styles.quickPromptsContainer}>
              <Text style={styles.promptsLabel}>SUGGESTED INQUIRIES</Text>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={QUICK_PROMPTS}
                keyExtractor={(_, index) => index.toString()}
                renderItem={({ item }) => (
                  <QuickPrompt text={item} onPress={handleQuickPrompt} />
                )}
                contentContainerStyle={styles.quickPromptsList}
              />
            </View>
          )}
          ListFooterComponent={() => (isTyping ? <TypingIndicator /> : null)}
        />

        <View style={styles.inputOuterContainer}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Ask about Zakat, Qur'an, Hadith, or Adhkar..."
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={500}
              onFocus={scrollToBottom}
            />
            <TouchableOpacity
              style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={!input.trim() || isTyping}
              activeOpacity={0.8}
            >
              <MizanIcon
                name="send"
                size={19}
                color={input.trim() ? colors.white : colors.textMuted}
                accentColor={input.trim() ? colors.secondaryLight : colors.textMuted}
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.disclaimer}>
            Educational Islamic guidance backed by classical sources. Consult a scholar for formal fatwas.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  aiHeaderBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.goldTint,
    borderWidth: 1,
    borderColor: colors.borderGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatContainer: {
    padding: spacing.md,
    paddingBottom: spacing.lg,
  },
  quickPromptsContainer: {
    marginBottom: spacing.md,
  },
  promptsLabel: {
    fontFamily: typography.bodyBold,
    fontSize: 10.5,
    letterSpacing: 1,
    color: colors.textMuted,
    marginBottom: 8,
  },
  quickPromptsList: {
    paddingRight: spacing.md,
  },
  inputOuterContainer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingTop: 10,
    paddingBottom: 4,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingTop: 11,
    paddingBottom: 11,
    minHeight: 46,
    maxHeight: 112,
    fontFamily: typography.body,
    fontSize: 15,
    color: colors.textPrimary,
  },
  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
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
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
});
