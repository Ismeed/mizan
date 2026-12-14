import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { aiService } from '../../src/services/ai.service';

export default function AIEvidenceScreen() {
  const router = useRouter();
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
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.content },
      ]);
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
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#062C22" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#D4AF37" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>AI Evidence &amp; Citation</Text>

        </View>
        <View style={styles.madhhabBadge}>
          <Text style={styles.madhhabBadgeText}>{madhhab}</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContainer}>
        {/* Evidence Card */}
        <View style={styles.evidenceCard}>
          <View style={styles.cardHeader}>
            <View style={styles.typeBadge}>
              <Ionicons
                name={evidenceType === 'QURAN' ? 'book-outline' : 'ribbon-outline'}
                size={16}
                color="#D4AF37"
              />
              <Text style={styles.typeBadgeText}>{evidenceType}</Text>
            </View>
            <Text style={styles.evidenceIdText}>{evidenceId}</Text>
          </View>

          <Text style={styles.canonicalRef}>{canonicalRef}</Text>

          {/* Arabic Text Display */}
          <View style={styles.arabicBox}>
            <Text style={styles.arabicText}>{arabicText}</Text>
          </View>

          {/* Approved Translation */}
          <View style={styles.translationBox}>
            <Text style={styles.translationLabel}>Approved Reference Text:</Text>
            <Text style={styles.translationText}>{translationText}</Text>
          </View>

          {/* Applied Rule Context */}
          <View style={styles.ruleContextBox}>
            <Text style={styles.ruleContextLabel}>Linked Calculation Decision:</Text>
            <Text style={styles.ruleContextValue}>Rule: {ruleId}</Text>
            <Text style={styles.ruleContextDesc}>{explanationText}</Text>
          </View>
        </View>

        {/* Chat Stream */}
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
              <Text style={styles.messageText}>{m.content}</Text>
            </View>
          ))}
          {loading && (
            <View style={[styles.messageBubble, styles.assistantBubble]}>
              <ActivityIndicator color="#D4AF37" size="small" />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Input Bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          placeholder="Ask about this evidence..."
          placeholderTextColor="#8F9E99"
          value={question}
          onChangeText={setQuestion}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Ionicons name="send" size={20} color="#062C22" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#041E17',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 175, 55, 0.2)',
    backgroundColor: '#062C22',
  },
  backButton: {
    padding: 6,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F4F6F5',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#D4AF37',
  },
  madhhabBadge: {
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    borderColor: '#D4AF37',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  madhhabBadgeText: {
    color: '#D4AF37',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    flex: 1,
  },
  scrollContainer: {
    padding: 16,
  },
  evidenceCard: {
    backgroundColor: '#0A3A2F',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    marginBottom: 20,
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
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  typeBadgeText: {
    color: '#D4AF37',
    fontSize: 11,
    fontWeight: '700',
  },
  evidenceIdText: {
    color: '#8F9E99',
    fontSize: 11,
    fontFamily: 'Platform',
  },
  canonicalRef: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F4F6F5',
    marginBottom: 12,
  },
  arabicBox: {
    backgroundColor: '#04221B',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    borderRightWidth: 3,
    borderRightColor: '#D4AF37',
  },
  arabicText: {
    fontSize: 22,
    color: '#F4F6F5',
    textAlign: 'right',
    lineHeight: 36,
  },
  translationBox: {
    marginBottom: 12,
  },
  translationLabel: {
    fontSize: 11,
    color: '#D4AF37',
    fontWeight: '600',
    marginBottom: 4,
  },
  translationText: {
    fontSize: 14,
    color: '#E0E6E4',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  ruleContextBox: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 6,
    padding: 10,
    marginTop: 4,
  },
  ruleContextLabel: {
    fontSize: 11,
    color: '#8F9E99',
    fontWeight: '600',
  },
  ruleContextValue: {
    fontSize: 13,
    color: '#D4AF37',
    fontWeight: '700',
    marginTop: 2,
  },
  ruleContextDesc: {
    fontSize: 12,
    color: '#B0C2BC',
    marginTop: 2,
  },
  chatSection: {
    marginTop: 8,
  },
  chatSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D4AF37',
    marginBottom: 12,
  },
  messageBubble: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    maxWidth: '85%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#D4AF37',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#0E483B',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
  },
  messageText: {
    fontSize: 14,
    color: '#F4F6F5',
    lineHeight: 20,
  },
  inputBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#062C22',
    borderTopWidth: 1,
    borderTopColor: 'rgba(212, 175, 55, 0.2)',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#041E17',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: '#F4F6F5',
    fontSize: 14,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#D4AF37',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
