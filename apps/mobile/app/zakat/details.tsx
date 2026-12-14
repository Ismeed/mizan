import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { MizanIcon, MizanIconName } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { useZakat } from '../../src/hooks/useZakat';
import { getCurrencySymbol } from '../../src/utils/currency.utils';
import type { IrrigationMethod, LivestockType } from '../../src/engine/zakat/types';

function SectionHeader({
  icon,
  iconBg,
  iconColor,
  title,
}: {
  icon: MizanIconName;
  iconBg: string;
  iconColor: string;
  title: string;
}) {
  return (
    <View style={sectionStyles.row}>
      <View style={[sectionStyles.iconBg, { backgroundColor: iconBg }]}>
        <MizanIcon name={icon} size={19} color={iconColor} accentColor={colors.secondary} duotone />
      </View>
      <Text style={sectionStyles.title}>{title}</Text>
    </View>
  );
}
const sectionStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  iconBg: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: { color: colors.textPrimary, fontFamily: typography.headingMedium, fontSize: 17 },
});

function CurrencyInput({
  label,
  value,
  onChangeText,
  placeholder = '0',
  currencySymbol,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  currencySymbol?: string;
}) {
  const symbol = currencySymbol || getCurrencySymbol();
  return (
    <View style={inputStyles.container}>
      <Text style={inputStyles.label}>{label}</Text>
      <View style={inputStyles.row}>
        <View style={inputStyles.prefix}>
          <Text style={inputStyles.prefixText}>{symbol}</Text>
        </View>
        <TextInput
          style={inputStyles.input}
          value={value}
          onChangeText={onChangeText}
          keyboardType="numeric"
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          returnKeyType="done"
        />
      </View>
    </View>
  );
}
const inputStyles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { color: colors.textSecondary, fontFamily: typography.bodySemiBold, fontSize: 13, marginBottom: 7 },
  row: {
    flexDirection: 'row',
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: colors.border,
  },
  prefix: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  prefixText: { color: colors.goldText, fontFamily: typography.bodyBold, fontSize: 17 },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 13,
    color: colors.textPrimary,
    fontFamily: typography.bodySemiBold,
    fontSize: 16,
  },
});

function RadioGroup<T extends string>({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  selected: T;
  onSelect: (v: T) => void;
}) {
  return (
    <View style={radioStyles.container}>
      <Text style={radioStyles.label}>{label}</Text>
      {options.map((opt) => (
        <TouchableOpacity key={opt.value} style={radioStyles.option} onPress={() => onSelect(opt.value)} activeOpacity={0.75}>
          <View style={[radioStyles.circle, selected === opt.value && radioStyles.circleSelected]}>
            {selected === opt.value && <View style={radioStyles.dot} />}
          </View>
          <Text style={[radioStyles.optionLabel, selected === opt.value && radioStyles.optionLabelSelected]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
const radioStyles = StyleSheet.create({
  container: { marginBottom: 8 },
  label: { color: colors.textSecondary, fontFamily: typography.bodySemiBold, fontSize: 13, marginBottom: 10 },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9 },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  circleSelected: { borderColor: colors.primary },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  optionLabel: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 14.5 },
  optionLabelSelected: { color: colors.textPrimary, fontFamily: typography.bodySemiBold },
});

interface LivestockRowProps {
  animalKey: LivestockType;
  label: string;
  nisab: number;
  isChecked: boolean;
  count: number;
  onToggle: () => void;
  onCountChange: (n: number) => void;
}
function LivestockRow({ label, nisab, isChecked, count, onToggle, onCountChange }: LivestockRowProps) {
  const decrement = () => onCountChange(Math.max(0, count - 1));
  const increment = () => onCountChange(count + 1);

  return (
    <View style={lsStyles.container}>
      <TouchableOpacity style={lsStyles.checkRow} onPress={onToggle} activeOpacity={0.8}>
        <View style={[lsStyles.checkbox, isChecked && lsStyles.checkboxChecked]}>
          {isChecked && <MizanIcon name="check" size={13} color={colors.white} />}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[lsStyles.checkLabel, isChecked && lsStyles.checkLabelActive]}>{label}</Text>
          <Text style={lsStyles.nisabHint}>Nisab: {nisab} {label.toLowerCase()}</Text>
        </View>
        {isChecked && count >= nisab && (
          <View style={lsStyles.duePill}>
            <Text style={lsStyles.duePillText}>DUE</Text>
          </View>
        )}
      </TouchableOpacity>

      {isChecked && (
        <View style={lsStyles.stepperRow}>
          <Text style={lsStyles.stepperLabel}>Number of {label}</Text>
          <View style={lsStyles.stepper}>
            <TouchableOpacity style={lsStyles.stepBtn} onPress={decrement} activeOpacity={0.7}>
              <Text style={lsStyles.stepSymbol}>−</Text>
            </TouchableOpacity>
            <Text style={lsStyles.stepCount}>{count}</Text>
            <TouchableOpacity style={lsStyles.stepBtn} onPress={increment} activeOpacity={0.7}>
              <MizanIcon name="plus" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
const lsStyles = StyleSheet.create({
  container: { marginBottom: 6 },
  checkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, gap: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.8,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkLabel: { color: colors.textSecondary, fontFamily: typography.bodyMedium, fontSize: 15 },
  checkLabelActive: { color: colors.textPrimary, fontFamily: typography.bodySemiBold },
  nisabHint: { color: colors.textMuted, fontFamily: typography.body, fontSize: 11.5, marginTop: 2 },
  duePill: { backgroundColor: colors.successTint, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  duePillText: { color: colors.success, fontSize: 10, fontFamily: typography.bodyBold },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 34,
    paddingBottom: 8,
  },
  stepperLabel: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 13 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepSymbol: { color: colors.primary, fontSize: 18, fontWeight: '700' },
  stepCount: { width: 44, textAlign: 'center', color: colors.textPrimary, fontFamily: typography.bodyBold, fontSize: 17 },
});

function CategoryCard({ children }: { children: React.ReactNode }) {
  return <View style={cardStyle.card}>{children}</View>;
}
const cardStyle = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
});

export default function ZakatDetailsScreen() {
  const { selectedTypes: param } = useLocalSearchParams<{ selectedTypes: string }>();
  const router = useRouter();
  const selectedTypes = param ? param.split(',') : [];

  const {
    cash, gold, silver, business, investments, agriculture, other,
    irrigation, livestockCounts, debts, currency,
    setField, setIrrigation, setLivestockCount, setSelectedTypes,
    calculate, isCalculating,
  } = useZakat();

  const has = useCallback((id: string) => selectedTypes.includes(id), [selectedTypes]);

  const handleCalculate = async () => {
    setSelectedTypes(selectedTypes);
    const result = await calculate(selectedTypes);
    if (result) router.push('/zakat/results');
  };

  const irrigationOptions: Array<{ value: IrrigationMethod; label: string }> = [
    { value: 'rain', label: 'Rain-fed / Natural Rainfall' },
    { value: 'artificial', label: 'Artificial Irrigation' },
    { value: 'mixed', label: 'Mixed Irrigation' },
  ];

  const hasLivestockType = (type: LivestockType) => (livestockCounts[type] ?? 0) > 0;
  const toggleLivestock = (type: LivestockType) => {
    if (hasLivestockType(type)) {
      setLivestockCount(type, 0);
    } else {
      setLivestockCount(type, 1);
    }
  };

  return (
    <SafeScreen edges={['top', 'bottom', 'left', 'right']}>
      <Header title="Enter Wealth Details" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.stepHeader}>
            <Text style={styles.stepText}>Step 2 of 3</Text>
            <Text style={styles.title}>Asset Values</Text>
            <Text style={styles.subtitle}>
              Enter the current market value of each selected asset in {currency} ({getCurrencySymbol(currency)}).
            </Text>
          </View>

          <View style={styles.nisabChip}>
            <MizanIcon name="info" size={16} color={colors.goldText} accentColor={colors.secondary} />
            <Text style={styles.nisabText}>Nisab threshold is automatically applied by the rule engine.</Text>
          </View>

          {has('cash') && (
            <CategoryCard>
              <SectionHeader icon="cash" iconBg={colors.emeraldTint} iconColor={colors.primary} title="Cash & Savings" />
              <CurrencyInput label="Total Cash & Savings Value" value={cash} onChangeText={(v) => setField('cash', v)} />
            </CategoryCard>
          )}

          {has('gold') && (
            <CategoryCard>
              <SectionHeader icon="gold" iconBg={colors.goldTint} iconColor={colors.goldText} title="Gold & Silver" />
              <CurrencyInput label="Total Gold Value" value={gold} onChangeText={(v) => setField('gold', v)} />
              <CurrencyInput label="Total Silver Value" value={silver} onChangeText={(v) => setField('silver', v)} />
            </CategoryCard>
          )}

          {has('business') && (
            <CategoryCard>
              <SectionHeader icon="business" iconBg={colors.emeraldTint} iconColor={colors.primary} title="Business Assets & Inventory" />
              <CurrencyInput label="Total Business Assets & Inventory Value" value={business} onChangeText={(v) => setField('business', v)} />
            </CategoryCard>
          )}

          {has('investments') && (
            <CategoryCard>
              <SectionHeader icon="investments" iconBg={colors.goldTint} iconColor={colors.goldText} title="Investments & Stocks" />
              <CurrencyInput label="Total Investment Value" value={investments} onChangeText={(v) => setField('investments', v)} />
            </CategoryCard>
          )}

          {has('agriculture') && (
            <CategoryCard>
              <SectionHeader icon="agriculture" iconBg={colors.emeraldTint} iconColor={colors.primary} title="Agriculture" />
              <CurrencyInput label="Crop Market Value" value={agriculture} onChangeText={(v) => setField('agriculture', v)} />
              <RadioGroup label="Irrigation Method" options={irrigationOptions} selected={irrigation} onSelect={setIrrigation} />
            </CategoryCard>
          )}

          {has('livestock') && (
            <CategoryCard>
              <SectionHeader icon="livestock" iconBg={colors.goldTint} iconColor={colors.goldText} title="Livestock" />
              <Text style={styles.lsInstruction}>
                Select livestock types you own and enter the herd count. Zakat is assessed independently per type.
              </Text>
              <LivestockRow animalKey="camels" label="Camels" nisab={5} isChecked={hasLivestockType('camels')} count={livestockCounts.camels ?? 0} onToggle={() => toggleLivestock('camels')} onCountChange={(n) => setLivestockCount('camels', n)} />
              <View style={styles.lsDivider} />
              <LivestockRow animalKey="cattle" label="Cattle" nisab={30} isChecked={hasLivestockType('cattle')} count={livestockCounts.cattle ?? 0} onToggle={() => toggleLivestock('cattle')} onCountChange={(n) => setLivestockCount('cattle', n)} />
              <View style={styles.lsDivider} />
              <LivestockRow animalKey="sheep" label="Sheep / Goats" nisab={40} isChecked={hasLivestockType('sheep')} count={livestockCounts.sheep ?? 0} onToggle={() => toggleLivestock('sheep')} onCountChange={(n) => setLivestockCount('sheep', n)} />
              <View style={styles.lsNote}>
                <MizanIcon name="info" size={14} color={colors.textMuted} accentColor={colors.secondary} />
                <Text style={styles.lsNoteText}>
                  Livestock Zakat is paid in kind based on authenticated Hadith (Sahih Bukhari 1450).
                </Text>
              </View>
            </CategoryCard>
          )}

          {has('others') && (
            <CategoryCard>
              <SectionHeader icon="others" iconBg={colors.surfaceElevated} iconColor={colors.textSecondary} title="Other Zakatable Assets" />
              <CurrencyInput label="Total Other Zakatable Assets" value={other} onChangeText={(v) => setField('other', v)} />
            </CategoryCard>
          )}

          {has('crypto') && (
            <CategoryCard>
              <SectionHeader icon="crypto" iconBg={colors.goldTint} iconColor={colors.goldText} title="Cryptocurrency" />
              <View style={styles.comingSoon}>
                <MizanIcon name="clock" size={30} color={colors.textMuted} accentColor={colors.secondary} />
                <Text style={styles.comingSoonText}>Coming Soon</Text>
                <Text style={styles.comingSoonSub}>Cryptocurrency Zakat is currently under scholarly review.</Text>
              </View>
            </CategoryCard>
          )}

          <View style={styles.deductionsSection}>
            <Text style={styles.deductionsTitle}>Deductions (Optional)</Text>
            <Text style={styles.deductionsSub}>Outstanding short-term debts may be deducted from your zakatable wealth.</Text>
            <CurrencyInput label="Outstanding Debts" value={debts} onChangeText={(v) => setField('debts', v)} placeholder="0" />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.calcButton, isCalculating && styles.calcButtonDisabled]}
            onPress={handleCalculate}
            disabled={isCalculating}
            activeOpacity={0.86}
          >
            {isCalculating ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Text style={styles.calcButtonText}>Calculate Zakat</Text>
                <MizanIcon name="arrow-right" size={19} color={colors.secondaryLight} />
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingBottom: 40 },
  stepHeader: { marginBottom: 16 },
  stepText: { color: colors.goldText, fontFamily: typography.bodyBold, fontSize: 11.5, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1.2 },
  title: { color: colors.textPrimary, fontFamily: typography.heading, fontSize: 25, marginBottom: 6 },
  subtitle: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 14, lineHeight: 21 },
  nisabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.goldTint,
    borderRadius: borderRadius.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  nisabText: { flex: 1, color: colors.goldText, fontFamily: typography.bodyMedium, fontSize: 12.5 },
  lsInstruction: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 13, lineHeight: 19, marginBottom: 14 },
  lsDivider: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  lsNote: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 12, padding: 12, backgroundColor: colors.surfaceElevated, borderRadius: 10 },
  lsNoteText: { flex: 1, color: colors.textMuted, fontFamily: typography.body, fontSize: 11.5, lineHeight: 17 },
  comingSoon: { alignItems: 'center', paddingVertical: 20, gap: 6 },
  comingSoonText: { color: colors.textPrimary, fontFamily: typography.headingMedium, fontSize: 17 },
  comingSoonSub: { color: colors.textMuted, fontFamily: typography.body, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  deductionsSection: {
    marginTop: 6,
    padding: 18,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  deductionsTitle: { color: colors.goldText, fontFamily: typography.headingMedium, fontSize: 16, marginBottom: 4 },
  deductionsSub: { color: colors.textSecondary, fontFamily: typography.body, fontSize: 13, lineHeight: 19, marginBottom: 14 },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  calcButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  calcButtonDisabled: { opacity: 0.6 },
  calcButtonText: { color: colors.white, fontFamily: typography.bodyBold, fontSize: 16 },
});
