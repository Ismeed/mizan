import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing, borderRadius } from '../../constants/spacing';
import { MizanIcon } from '../ui/MizanIcon';

interface ChatBubbleProps {
  message: string;
  isUser: boolean;
  timestamp: string;
}

function renderInlineBold(line: string, isUser: boolean) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <Text
          key={i}
          style={[
            styles.boldText,
            { color: isUser ? colors.white : colors.primaryDark },
          ]}
        >
          {part.slice(2, -2)}
        </Text>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function isArabicParagraph(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  const arabicChars = (trimmed.match(/[\u0600-\u06FF]/g) || []).length;
  return arabicChars > 6 && arabicChars / trimmed.length > 0.45;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, isUser, timestamp }) => {
  const paragraphs = message.split('\n');

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.aiContainer]}>
      {!isUser && (
        <View style={styles.avatarContainer}>
          <View style={styles.aiBadge}>
            <MizanIcon name="ai-star" size={15} color={colors.secondaryLight} accentColor={colors.secondary} duotone />
          </View>
        </View>
      )}

      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        {!isUser && <Text style={styles.aiSenderLabel}>MIZAN AI · Verified Guidance</Text>}

        {paragraphs.map((line, idx) => {
          if (!line.trim()) {
            return <View key={idx} style={styles.paragraphSpacer} />;
          }
          if (!isUser && isArabicParagraph(line)) {
            return (
              <View key={idx} style={styles.arabicSnippet}>
                <Text style={styles.arabicSnippetText}>{line.trim()}</Text>
              </View>
            );
          }
          return (
            <Text key={idx} style={[styles.text, isUser ? styles.userText : styles.aiText]}>
              {renderInlineBold(line, isUser)}
            </Text>
          );
        })}

        <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.aiTimestamp]}>
          {timestamp}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
    maxWidth: '90%',
  },
  userContainer: {
    alignSelf: 'flex-end',
  },
  aiContainer: {
    alignSelf: 'flex-start',
  },
  avatarContainer: {
    marginRight: spacing.xs,
    justifyContent: 'flex-start',
    paddingTop: 2,
  },
  aiBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    flexShrink: 1,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: borderRadius.xl,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 6,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 2,
  },
  aiBubble: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  aiSenderLabel: {
    fontFamily: typography.bodyBold,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.goldText,
    marginBottom: 6,
  },
  paragraphSpacer: {
    height: 6,
  },
  arabicSnippet: {
    backgroundColor: colors.cream,
    borderRadius: borderRadius.md,
    borderRightWidth: 3,
    borderRightColor: colors.secondary,
    borderWidth: 1,
    borderColor: colors.borderGold,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginVertical: 6,
  },
  arabicSnippetText: {
    fontFamily: typography.arabicMushaf,
    fontSize: 21,
    lineHeight: 38,
    color: colors.textPrimary,
    textAlign: 'right',
  },
  text: {
    fontFamily: typography.body,
    fontSize: 14.5,
    lineHeight: 22,
  },
  boldText: {
    fontFamily: typography.bodyBold,
  },
  userText: {
    color: colors.white,
  },
  aiText: {
    color: colors.textPrimary,
  },
  timestamp: {
    fontFamily: typography.body,
    fontSize: 10,
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.78)',
  },
  aiTimestamp: {
    color: colors.textMuted,
  },
});
