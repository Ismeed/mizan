import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { MizanIcon } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { useZakatStore } from '../../src/stores/zakat.store';
import { pdfService } from '../../src/services/pdf.service';
import type { CategoryResult } from '../../src/engine/zakat/types';

function fmt(amount: number, currency = 'NGN'): string {
  const sym: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', EUR: '€', SAR: '﷼', AED: 'د.إ' };
  const prefix = sym[currency] ?? currency + ' ';
  return `${prefix}${amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function SummaryRow({
  label,
  value,
  highlight = false,
  muted = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  muted?: boolean;
}) {
  return (
    <View style={summaryStyles.row}>
      <Text style={[summaryStyles.label, muted && summaryStyles.muted]}>{label}</Text>
      <Text style={[summaryStyles.value, highlight && summaryStyles.highlight, muted && summaryStyles.muted]}>
        {value}
      </Text>
    </View>
  );
}

const summaryStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9 },
  label: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 13.5, flex: 1, paddingRight: 8 },
  value: { color: colors.textPrimary, fontFamily: typography.bodySemiBold, fontSize: 14 },
  highlight: { color: colors.primary, fontFamily: typography.bodyBold },
  muted: { color: colors.textMuted, fontSize: 13 },
});

function isLivestockCategory(id: string): boolean {
  return id === 'livestock' || id.startsWith('livestock_');
}

function CategoryCard({
  cat,
  currency,
  onAskAI,
  onViewEvidence,
}: {
  cat: CategoryResult;
  currency: string;
  onAskAI: (cat: CategoryResult) => void;
  onViewEvidence: (cat: CategoryResult) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const isLivestock = isLivestockCategory(cat.id);
  const showAmount = !isLivestock && cat.declared > 0;

  return (
    <View style={catStyles.card}>
      <View style={catStyles.headerRow}>
        <View style={catStyles.namePill}>
          <View style={[catStyles.dot, { backgroundColor: cat.isEligible ? colors.success : colors.textMuted }]} />
          <Text style={catStyles.name}>{cat.name}</Text>
        </View>
        {cat.isEligible && !isLivestock && <Text style={catStyles.zakatBadge}>{fmt(cat.zakatDue, currency)}</Text>}
        {isLivestock && cat.isEligible && <Text style={catStyles.zakatBadge}>Due in Kind</Text>}
        {!cat.isEligible && <Text style={catStyles.notDueBadge}>Not Due</Text>}
      </View>

      <View style={catStyles.divider} />

      {showAmount && (
        <View style={catStyles.dataRow}>
          <Text style={catStyles.dataLabel}>Declared</Text>
          <Text style={catStyles.dataValue}>{fmt(cat.declared, currency)}</Text>
        </View>
      )}

      {cat.rateLabel !== 'Per Hadith Table' && (
        <View style={catStyles.dataRow}>
          <Text style={catStyles.dataLabel}>Applicable Rate</Text>
          <Text style={catStyles.dataValue}>{cat.rateLabel}</Text>
        </View>
      )}

      {cat.metadata &&
        Object.entries(cat.metadata).map(([k, v]) => (
          <View style={catStyles.dataRow} key={k}>
            <Text style={catStyles.dataLabel}>{k}</Text>
            <Text style={catStyles.dataValue}>{v}</Text>
          </View>
        ))}

      {showAmount && cat.isEligible && (
        <View style={catStyles.dataRow}>
          <Text style={catStyles.dataLabel}>Zakat Due</Text>
          <Text style={[catStyles.dataValue, catStyles.gold]}>{fmt(cat.zakatDue, currency)}</Text>
        </View>
      )}

      <TouchableOpacity style={catStyles.expandBtn} onPress={() => setExpanded((e) => !e)} activeOpacity={0.75}>
        <Text style={catStyles.expandLabel}>{expanded ? 'Hide explanation' : 'View explanation & references'}</Text>
        <MizanIcon name="chevron-right" size={14} color={colors.goldText} />
      </TouchableOpacity>

      {expanded && (
        <View style={catStyles.explanationBox}>
          <Text style={catStyles.explanationText}>{cat.explanation}</Text>
          {cat.references.length > 0 && (
            <View style={catStyles.refsContainer}>
              {cat.references.map((ref, i) => (
                <View key={i} style={catStyles.refRow}>
                  <View style={[catStyles.refBadge, ref.type === 'quran' ? catStyles.quranBadge : catStyles.hadithBadge]}>
                    <Text style={[catStyles.refBadgeText, ref.type !== 'quran' && { color: colors.primary }]}>
                      {ref.type === 'quran' ? "Qur'an" : 'Hadith'}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={catStyles.refText}>{ref.text}</Text>
                    <Text style={catStyles.refSource}>— {ref.source}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
          <View style={catStyles.aiActionsRow}>
            {cat.references.length > 0 && (
              <TouchableOpacity style={catStyles.evidenceChip} onPress={() => onViewEvidence(cat)} activeOpacity={0.8}>
                <MizanIcon name="scripture" size={13} color={colors.primary} />
                <Text style={catStyles.evidenceChipText}>Evidence Detail</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={catStyles.askAiChip} onPress={() => onAskAI(cat)} activeOpacity={0.8}>
              <MizanIcon name="ai-star" size={13} color={colors.white} accentColor={colors.secondaryLight} />
              <Text style={catStyles.askAiChipText}>Ask MIZAN AI</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const catStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  namePill: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  name: { color: colors.textPrimary, fontFamily: typography.bodyBold, fontSize: 15 },
  zakatBadge: {
    backgroundColor: colors.successTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    color: colors.success,
    fontSize: 12.5,
    fontFamily: typography.bodyBold,
  },
  notDueBadge: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: typography.bodyMedium,
  },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  dataRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  dataLabel: { color: colors.textMuted, fontFamily: typography.body, fontSize: 13 },
  dataValue: { color: colors.textPrimary, fontFamily: typography.bodySemiBold, fontSize: 13 },
  gold: { color: colors.goldText },
  expandBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  expandLabel: { color: colors.goldText, fontFamily: typography.bodySemiBold, fontSize: 12 },
  explanationBox: {
    marginTop: 12,
    backgroundColor: colors.cream,
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 3.5,
    borderLeftColor: colors.secondary,
  },
  explanationText: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 13, lineHeight: 20, marginBottom: 12 },
  refsContainer: { gap: 10 },
  refRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  refBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  quranBadge: { backgroundColor: colors.goldTint },
  hadithBadge: { backgroundColor: colors.emeraldTint },
  refBadgeText: { fontSize: 10, fontFamily: typography.bodyBold, color: colors.goldText },
  refText: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 12, lineHeight: 18, fontStyle: 'italic' },
  refSource: { color: colors.textMuted, fontFamily: typography.body, fontSize: 11, marginTop: 2 },
  aiActionsRow: { flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' },
  evidenceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  evidenceChipText: { color: colors.primary, fontSize: 12, fontFamily: typography.bodySemiBold },
  askAiChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  askAiChipText: { color: colors.white, fontSize: 12, fontFamily: typography.bodySemiBold },
});

export default function ZakatResultsScreen() {
  const router = useRouter();
  const { engineResult, reset } = useZakatStore();
  const [isSaving, setIsSaving] = useState(false);
  const [isPdf, setIsPdf] = useState(false);

  if (!engineResult) {
    return (
      <SafeScreen edges={['top', 'bottom', 'left', 'right']}>
        <Header title="Zakat Results" />
        <View style={styles.centered}>
          <MizanIcon name="zakat-vault" size={56} color={colors.primary} accentColor={colors.secondary} duotone />
          <Text style={styles.emptyTitle}>No Result Found</Text>
          <Text style={styles.emptyText}>Please complete the wealth details to calculate Zakat.</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.back()}>
            <Text style={styles.primaryBtnText}>Enter Details</Text>
          </TouchableOpacity>
        </View>
      </SafeScreen>
    );
  }

  const {
    isDue,
    totalDeclaredWealth,
    totalDebts,
    netZakatableWealth,
    nisabThreshold,
    totalZakatDue,
    categories,
    madhhab,
    currency,
    calculatedAt,
  } = engineResult;

  const dateStr = new Date(calculatedAt).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await pdfService.saveZakatEngineResult(engineResult);
      Alert.alert('Saved', 'Your Zakat calculation has been saved to history.');
    } catch {
      Alert.alert('Notice', 'Could not save to history at this time.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePDF = async () => {
    setIsPdf(true);
    try {
      await pdfService.generateAndShareZakatEnginePDF(engineResult);
    } catch (err) {
      console.error('PDF error:', err);
      Alert.alert('PDF Error', 'Could not generate the report. Please try again.');
    } finally {
      setIsPdf(false);
    }
  };

  const handleHome = () => {
    reset();
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace('/(tabs)');
  };

  const meetsNisab = netZakatableWealth >= nisabThreshold;
  const hasEligibleLivestock = categories.some((c) => isLivestockCategory(c.id) && c.isEligible);

  const handleExplainOverallAI = () => {
    const catSummary = categories
      .map((c) => `${c.name} (${isLivestockCategory(c.id) ? 'Due in kind' : fmt(c.zakatDue, currency)})`)
      .join(', ');
    const prompt = `Explain my Zakat calculation (${madhhab} school): Declared ${fmt(totalDeclaredWealth, currency)}, Debts ${fmt(totalDebts, currency)}, Net Wealth ${fmt(netZakatableWealth, currency)}, Nisab ${fmt(nisabThreshold, currency)}, Total Zakat Due ${fmt(totalZakatDue, currency)}${catSummary ? `. Categories: ${catSummary}` : ''}. Include Qur'an & Hadith references.`;
    router.push({ pathname: '/(tabs)/ai-assistant', params: { message: prompt } } as any);
  };

  const handleAskCategoryAI = (cat: CategoryResult) => {
    const refSources = cat.references.map((r) => r.source).join(', ');
    const prompt = `Explain the Zakat ruling and references (${refSources || 'Quran & Sunnah'}) for ${cat.name} under the ${madhhab} school (Declared: ${isLivestockCategory(cat.id) ? 'Livestock' : fmt(cat.declared, currency)}, Rate: ${cat.rateLabel}).`;
    router.push({ pathname: '/(tabs)/ai-assistant', params: { message: prompt } } as any);
  };

  const handleViewCategoryEvidence = (cat: CategoryResult) => {
    const primaryRef = cat.references[0];
    if (!primaryRef) return;
    router.push({
      pathname: '/ai-assistant/evidence',
      params: {
        evidenceId: `ZAKAT-${cat.id.toUpperCase()}`,
        evidenceType: primaryRef.type === 'quran' ? 'QURAN' : 'HADITH',
        canonicalReference: primaryRef.source,
        translationText: primaryRef.text,
        explanation: cat.explanation,
        madhhab,
        ruleId: `ZAKAT-${cat.id.toUpperCase()}-RULE`,
      },
    } as any);
  };

  return (
    <SafeScreen edges={['top', 'bottom', 'left', 'right']}>
      <Header title="Zakat Results" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={[styles.statusBanner, isDue ? styles.bannerDue : styles.bannerNotDue]}>
          <MizanIcon
            name={isDue ? 'check-circle' : 'info'}
            size={26}
            color={isDue ? colors.success : colors.textMuted}
            accentColor={colors.secondary}
            duotone
          />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.statusTitle, { color: isDue ? colors.success : colors.textPrimary }]}>
              {isDue ? 'Zakat is Obligatory' : 'Zakat Not Obligatory'}
            </Text>
            <Text style={styles.statusSub}>
              {isDue
                ? `Total Zakat due this lunar year: ${fmt(totalZakatDue, currency)}`
                : 'Your declared wealth is below the Nisab threshold.'}
            </Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{dateStr}</Text>
          <Text style={styles.metaText}>School: {madhhab}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Overall Summary</Text>
          <View style={styles.cardDivider} />
          <SummaryRow label="Total Declared Wealth" value={fmt(totalDeclaredWealth, currency)} />
          {totalDebts > 0 && <SummaryRow label="(-) Outstanding Debts" value={`−${fmt(totalDebts, currency)}`} muted />}
          <SummaryRow label="Net Zakatable Wealth" value={fmt(netZakatableWealth, currency)} highlight />
          <View style={styles.cardDivider} />
          <SummaryRow label="Nisab Threshold" value={fmt(nisabThreshold, currency)} />
          <View style={styles.nisabStatus}>
            <Text style={styles.nisabLabel}>Nisab Status</Text>
            <View style={[styles.nisabBadge, meetsNisab ? styles.nisabMet : styles.nisabNotMet]}>
              <MizanIcon name={meetsNisab ? 'check' : 'close-circle'} size={12} color={meetsNisab ? colors.success : colors.error} />
              <Text style={[styles.nisabBadgeText, { color: meetsNisab ? colors.success : colors.error }]}>
                {meetsNisab ? 'Meets Nisab' : 'Below Nisab'}
              </Text>
            </View>
          </View>

          <View style={styles.totalZakatBox}>
            <Text style={styles.totalZakatLabel}>TOTAL ZAKAT DUE</Text>
            <Text style={styles.totalZakatValue}>{fmt(totalZakatDue, currency)}</Text>
          </View>

          <TouchableOpacity style={styles.aiExplainBtn} onPress={handleExplainOverallAI} activeOpacity={0.86}>
            <MizanIcon name="ai-star" size={16} color={colors.primaryDark} accentColor={colors.primaryDark} />
            <Text style={styles.aiExplainBtnText}>Explain My Zakat &amp; Citations with MIZAN AI</Text>
          </TouchableOpacity>
        </View>

        {categories.length > 0 && (
          <>
            <Text style={styles.sectionHeading}>Breakdown by Wealth Category</Text>
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                cat={cat}
                currency={currency}
                onAskAI={handleAskCategoryAI}
                onViewEvidence={handleViewCategoryEvidence}
              />
            ))}
          </>
        )}

        {hasEligibleLivestock && (
          <View style={styles.livestockNote}>
            <MizanIcon name="info" size={18} color={colors.warning} />
            <Text style={styles.livestockNoteText}>
              Livestock Zakat is paid in kind (animals), not as a monetary sum. Please consult a qualified scholar for the applicable equivalent.
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleSave} disabled={isSaving}>
            {isSaving ? <ActivityIndicator color={colors.white} /> : <Text style={styles.primaryBtnText}>Save to History</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.outlineBtn} onPress={handlePDF} disabled={isPdf}>
            {isPdf ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <View style={styles.btnRow}>
                <MizanIcon name="pdf" size={18} color={colors.primary} accentColor={colors.secondary} />
                <Text style={styles.outlineBtnText}>Download PDF Report</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkBtn} onPress={handleHome}>
            <Text style={styles.linkBtnText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingBottom: 48 },

  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  emptyTitle: { color: colors.textPrimary, fontFamily: typography.heading, fontSize: 20 },
  emptyText: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 14, textAlign: 'center', lineHeight: 21 },

  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  bannerDue: { backgroundColor: colors.successTint, borderColor: 'rgba(18, 122, 75, 0.25)' },
  bannerNotDue: { backgroundColor: colors.surface, borderColor: colors.border },
  statusTitle: { fontFamily: typography.headingMedium, fontSize: 17 },
  statusSub: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 13, marginTop: 2, lineHeight: 18 },

  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  metaText: { color: colors.textMuted, fontFamily: typography.bodyMedium, fontSize: 12 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  cardTitle: { color: colors.textPrimary, fontFamily: typography.headingMedium, fontSize: 17, marginBottom: 12 },
  cardDivider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },

  nisabStatus: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  nisabLabel: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 14 },
  nisabBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  nisabMet: { backgroundColor: colors.successTint },
  nisabNotMet: { backgroundColor: colors.errorTint },
  nisabBadgeText: { fontSize: 12.5, fontFamily: typography.bodyBold },

  totalZakatBox: {
    marginTop: 14,
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  totalZakatLabel: { color: colors.secondaryLight, fontFamily: typography.bodyBold, fontSize: 11, letterSpacing: 1.4, marginBottom: 4 },
  totalZakatValue: { color: colors.white, fontFamily: typography.heading, fontSize: 32 },
  aiExplainBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  aiExplainBtnText: { color: colors.primaryDark, fontFamily: typography.bodyBold, fontSize: 13 },

  sectionHeading: { color: colors.textPrimary, fontFamily: typography.headingMedium, fontSize: 17, marginBottom: 12 },

  livestockNote: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    backgroundColor: colors.warningTint,
    borderRadius: borderRadius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderGold,
    marginBottom: 16,
  },
  livestockNoteText: { flex: 1, color: colors.warning, fontFamily: typography.body, fontSize: 13, lineHeight: 19 },

  actions: { gap: 12, marginTop: 8 },
  primaryBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: borderRadius.lg, alignItems: 'center' },
  primaryBtnText: { color: colors.white, fontFamily: typography.bodyBold, fontSize: 15.5 },
  outlineBtn: { borderWidth: 1.3, borderColor: colors.primary, backgroundColor: colors.surface, paddingVertical: 15, borderRadius: borderRadius.lg, alignItems: 'center' },
  outlineBtnText: { color: colors.primary, fontFamily: typography.bodySemiBold, fontSize: 15 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  linkBtn: { alignItems: 'center', paddingVertical: 10 },
  linkBtnText: { color: colors.textMuted, fontFamily: typography.bodyMedium, fontSize: 14 },
});
