import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { MizanIcon } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { aiService } from '../../src/services/ai.service';

export default function AIEvidenceScreen() {
  const params = useLocalSearchParams();

  const evidenceId = (params.evidenceId as string) || 'ZAKAT-AT-TAWBAH-103';
  const evidenceType = (params.evidenceType as string) || 'QURAN';
  const canonicalRef = (params.canonicalReference as string) || 'Surah At-Tawbah (9:103)';
  const madhhab = (params.madhhab as string) || 'MALIKI';
  const ruleId = (params.ruleId as string) || 'ZAKAT-STANDARD-2_5';
  const arabicText =
    (params.arabicText as string) ||
    'خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا';
  const translationText =
    (params.translationText as string) ||
    '"Take, [O, Muhammad], from their wealth a charity by which you purify them and cause them increase..."';
  const explanationText =
    (params.explanation as string) ||
    'Determines Zakat eligibility, Nisab threshold, and 2.5% (1/40th) calculation rules under Islamic Shariah.';

  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: `Assalamu Alaikum! This ${evidenceType.toLowerCase()} reference (${canonicalRef}) supports rule [${ruleId}] under the ${madhhab} madhhab. Ask anything about this citation or how it applies to your Zakat.`,
    },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!question.trim() || loading) return;
    const userMsg = question.trim();
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setQuestion('');
    setLoading(true);

    try {
      const contextualPrompt = `Regarding ${canonicalRef} (${ruleId}, ${madhhab} madhhab): ${userMsg}`;
      const res = await aiService.sendMessage(contextualPrompt, []);
      setMessages((prev) => [...prev, { role: 'assistant', content: res.content }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `This citation (${canonicalRef}) supports deterministic Zakat rulings under the ${madhhab} school. MIZAN AI strictly explains verified Qur'an and Hadith evidence without altering calculated amounts.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen edges={['top', 'bottom', 'left', 'right']}>
      <Header
        title="AI Evidence"
        rightElement={
          <View style={styles.madhhabBadge}>
            <Text style={styles.madhhabBadgeText}>{madhhab}</Text>
          </View>
        }
      />

      <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContainer}>
        {/* Pure White Evidence Card */}
        <View style={styles.evidenceCard}>
          <View style={styles.cardHeader}>
            <View style={styles.typeBadge}>
              <MizanIcon
                name={evidenceType === 'QURAN' ? 'quran' : 'hadith'}
                size={14}
                color={colors.goldText}
                accentColor={colors.secondary}
              />
              <Text style={styles.typeBadgeText}>{evidenceType}</Text>
            </View>
            <Text style={styles.evidenceIdText}>{evidenceId}</Text>
          </View>

          <Text style={styles.canonicalRef}>{canonicalRef}</Text>

          <View style={styles.arabicBox}>
            <Text style={styles.arabicText}>{arabicText}</Text>
          </View>

          <View style={styles.translationBox}>
            <Text style={styles.translationLabel}>Approved Reference Text</Text>
            <Text style={styles.translationText}>{translationText}</Text>
          </View>

          <View style={styles.ruleContextBox}>
            <Text style={styles.ruleContextLabel}>Linked Calculation Decision</Text>
            <Text style={styles.ruleContextValue}>Rule: {ruleId}</Text>
            <Text style={styles.ruleContextDesc}>{explanationText}</Text>
          </View>
        </View>

        {/* Scholar-Guided QA */}
        <View style={styles.chatSection}>
          <Text style={styles.chatSectionTitle}>Scholar-Guided QA</Text>
          {messages.map((m, idx) => (
            <View
              key={idx}
              style={[
                styles.messageBubble,
                m.role === 'user' ? styles.userBubble : styles.assistantBubble,
              ]}
            >
              <Text style={[styles.messageText, m.role === 'user' && styles.userMessageText]}>
                {m.content}
              </Text>
            </View>
          ))}
          {loading && (
            <View style={[styles.messageBubble, styles.assistantBubble]}>
              <ActivityIndicator color={colors.primary} size="small" />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Clean White Composer Bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          placeholder="Ask about this evidence..."
          placeholderTextColor={colors.textMuted}
          value={question}
          onChangeText={setQuestion}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend} activeOpacity={0.85}>
          <MizanIcon name="send" size={18} color={colors.white} accentColor={colors.secondaryLight} />
        </TouchableOpacity>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  madhhabBadge: {
    backgroundColor: colors.emeraldTint,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  madhhabBadgeText: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 10,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContainer: {
    padding: spacing.md,
    paddingBottom: 32,
  },
  evidenceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.goldTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  typeBadgeText: {
    color: colors.goldText,
    fontSize: 11,
    fontFamily: typography.bodyBold,
    letterSpacing: 0.5,
  },
  evidenceIdText: {
    color: colors.textMuted,
    fontSize: 10.5,
    fontFamily: typography.mono,
  },
  canonicalRef: {
    color: colors.textPrimary,
    fontSize: 20,
    fontFamily: typography.heading,
    marginBottom: spacing.md,
  },
  arabicBox: {
    backgroundColor: colors.cream,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    borderRightWidth: 3.5,
    borderRightColor: colors.secondary,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  arabicText: {
    color: colors.textPrimary,
    fontSize: 22,
    textAlign: 'right',
    lineHeight: 38,
  },
  translationBox: {
    marginBottom: spacing.md,
  },
  translationLabel: {
    color: colors.goldText,
    fontSize: 11.5,
    fontFamily: typography.bodyBold,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  translationText: {
    color: colors.textSecondary,
    fontSize: 14.5,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  ruleContextBox: {
    backgroundColor: colors.surfaceElevated,
    padding: 14,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ruleContextLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: typography.bodySemiBold,
    marginBottom: 2,
  },
  ruleContextValue: {
    color: colors.primary,
    fontSize: 13.5,
    fontFamily: typography.bodyBold,
    marginBottom: 4,
  },
  ruleContextDesc: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  chatSection: {
    marginTop: 4,
  },
  chatSectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontFamily: typography.headingMedium,
    marginBottom: 12,
  },
  messageBubble: {
    padding: 14,
    borderRadius: borderRadius.lg,
    marginBottom: 10,
    maxWidth: '88%',
  },
  userBubble: {
    backgroundColor: colors.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: colors.surface,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  messageText: {
    color: colors.textPrimary,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 21,
  },
  userMessageText: {
    color: colors.white,
  },
  inputBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.background,
    color: colors.textPrimary,
    borderRadius: borderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontFamily: typography.body,
    fontSize: 14,
    marginRight: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendButton: {
    backgroundColor: colors.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
