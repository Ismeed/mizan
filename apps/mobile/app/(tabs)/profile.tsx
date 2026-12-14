import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Modal,
  TextInput, FlatList, TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { Avatar } from '../../src/components/ui/Avatar';
import { Badge } from '../../src/components/ui/Badge';
import { Divider } from '../../src/components/ui/Divider';
import { MizanIcon, MizanIconName } from '../../src/components/ui/MizanIcon';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';
import { useAuth } from '../../src/hooks/useAuth';
import { useSettingsStore, MadhhabCode, CurrencyCode, LanguageCode } from '../../src/stores/settings.store';
import { MadhhabProvider } from '../../src/providers/madhhab.provider';
import { SUPPORTED_CURRENCIES, getCurrencyInfo } from '../../src/utils/currency.utils';
import { useTranslation } from '../../src/i18n/useTranslation';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { t, isRTL } = useTranslation();
  const {
    language, setLanguage,
    madhhab, setMadhhab,
    currency, setCurrency,
    hapticsEnabled, toggleHaptics,
  } = useSettingsStore();

  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [madhhabModalVisible, setMadhhabModalVisible] = useState(false);
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);
  const [currencySearch, setCurrencySearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)');
  };

  const handleSelectLanguage = async (lang: LanguageCode) => {
    await setLanguage(lang);
    setLanguageModalVisible(false);
    showToast(t('preferenceUpdated'));
  };

  const handleSelectMadhhab = async (code: MadhhabCode) => {
    await setMadhhab(code);
    setMadhhabModalVisible(false);
    showToast(t('preferenceUpdated'));
  };

  const handleSelectCurrency = async (code: CurrencyCode) => {
    await setCurrency(code);
    setCurrencyModalVisible(false);
    setCurrencySearch('');
    showToast(t('preferenceUpdated'));
  };

  const languageOptions: Array<{ code: LanguageCode; label: string; native: string; supported: boolean }> = [
    { code: 'en', label: 'English', native: 'English', supported: true },
    { code: 'ar', label: 'Arabic', native: 'العربية', supported: true },
    { code: 'ha', label: 'Hausa', native: 'Hausa', supported: true },
    { code: 'fr', label: 'French', native: 'Français', supported: false },
    { code: 'ur', label: 'Urdu', native: 'اردو', supported: false },
    { code: 'tr', label: 'Turkish', native: 'Türkçe', supported: false },
  ];

  const filteredCurrencies = SUPPORTED_CURRENCIES.filter(
    (c) =>
      c.name.toLowerCase().includes(currencySearch.toLowerCase()) ||
      c.code.toLowerCase().includes(currencySearch.toLowerCase())
  );

  const madhhabOptions: Array<{ code: MadhhabCode; label: string; isDefault?: boolean }> = [
    { code: 'MALIKI', label: 'Maliki', isDefault: true },
    { code: 'HANAFI', label: 'Hanafi' },
    { code: 'SHAFII', label: "Shafi'i" },
    { code: 'HANBALI', label: 'Hanbali' },
    { code: 'JAFARI', label: "Ja'fari" },
  ];

  const activeCurrencyInfo = getCurrencyInfo(currency);
  const activeMadhhabLabel =
    MadhhabProvider.getDisplayName(madhhab) + (madhhab.toUpperCase() === 'MALIKI' ? ' (Default)' : '');

  const getLanguageLabel = (code: string) => {
    switch (code) {
      case 'ar':
        return 'العربية';
      case 'ha':
        return 'Hausa';
      case 'en':
      default:
        return 'English';
    }
  };

  const SettingsRow = ({
    icon,
    title,
    value,
    onPress,
    showToggle = false,
    toggleValue = false,
    onToggle,
  }: {
    icon: MizanIconName;
    title: string;
    value?: string;
    onPress?: () => void;
    showToggle?: boolean;
    toggleValue?: boolean;
    onToggle?: () => void;
  }) => (
    <TouchableOpacity
      style={styles.settingsRow}
      onPress={onPress}
      disabled={showToggle || !onPress}
      activeOpacity={0.75}
    >
      <View style={styles.settingsRowLeft}>
        <View style={styles.settingsIcon}>
          <MizanIcon name={icon} size={18} color={colors.primary} accentColor={colors.secondary} duotone />
        </View>
        <Text style={[styles.settingsTitle, { textAlign: isRTL ? 'right' : 'left' }]}>{title}</Text>
      </View>
      <View style={styles.settingsRowRight}>
        {value && <Text style={styles.settingsValue}>{value}</Text>}
        {showToggle ? (
          <Switch
            value={toggleValue}
            onValueChange={onToggle}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={toggleValue ? colors.secondaryLight : colors.white}
          />
        ) : (
          <MizanIcon name="chevron-right" size={16} color={colors.textMuted} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeScreen edges={['top', 'left', 'right']}>
      <Header title={t('profileTitle')} showBack={false} />

      {toastMessage && (
        <View style={styles.toastBanner}>
          <MizanIcon name="check-circle" size={18} color={colors.white} accentColor={colors.secondaryLight} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <Avatar name={user?.name || 'User'} size={68} style={styles.avatar} />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{user?.name || 'User Name'}</Text>
            <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>
            {user?.isPremium && <Badge label="Premium Member" variant="premium" style={styles.badge} />}
          </View>
          <TouchableOpacity style={styles.editBtn} activeOpacity={0.75}>
            <MizanIcon name="edit" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {!user?.isPremium && (
          <TouchableOpacity style={styles.premiumBanner} activeOpacity={0.85}>
            <View style={styles.premiumContent}>
              <View style={{ flex: 1 }}>
                <Text style={styles.premiumTitle}>{t('upgradePremium')}</Text>
                <Text style={styles.premiumSubtitle}>{t('premiumSubtitle')}</Text>
              </View>
              <View style={styles.starBadge}>
                <MizanIcon name="star" size={20} color={colors.goldText} accentColor={colors.secondary} />
              </View>
            </View>
          </TouchableOpacity>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('preferences')}</Text>
          <View style={styles.card}>
            <SettingsRow
              icon="globe"
              title={t('language')}
              value={getLanguageLabel(language)}
              onPress={() => setLanguageModalVisible(true)}
            />
            <Divider style={styles.divider} />
            <SettingsRow
              icon="madhhab-book"
              title={t('madhhabPreference')}
              value={activeMadhhabLabel}
              onPress={() => setMadhhabModalVisible(true)}
            />
            <Divider style={styles.divider} />
            <SettingsRow
              icon="currency"
              title={t('defaultCurrency')}
              value={`${activeCurrencyInfo.code} (${activeCurrencyInfo.symbol})`}
              onPress={() => setCurrencyModalVisible(true)}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('appSettings')}</Text>
          <View style={styles.card}>
            <SettingsRow icon="moon" title="Theme Edition" value="White & Emerald" />
            <Divider style={styles.divider} />
            <SettingsRow
              icon="sliders"
              title={t('haptics')}
              showToggle
              toggleValue={hapticsEnabled}
              onToggle={toggleHaptics}
            />
            <Divider style={styles.divider} />
            <SettingsRow icon="shield" title={t('biometrics')} value="Off" />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('supportSection')}</Text>
          <View style={styles.card}>
            <SettingsRow icon="help" title={t('helpSupport')} onPress={() => router.push('/help')} />
            <Divider style={styles.divider} />
            <SettingsRow icon="info" title={t('aboutMizan')} onPress={() => router.push('/help/about')} />
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <MizanIcon name="logout" size={19} color={colors.error} />
          <Text style={styles.logoutText}>{t('logout')}</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>MIZAN v1.0.4 · White, Emerald &amp; Gold Edition</Text>
      </ScrollView>

      {/* ── LANGUAGE MODAL ── */}
      <Modal
        visible={languageModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setLanguageModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>{t('language')}</Text>
                    <Text style={styles.modalSubtitle}>Select your preferred application language</Text>
                  </View>
                  <TouchableOpacity onPress={() => setLanguageModalVisible(false)}>
                    <MizanIcon name="close-circle" size={24} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalList}>
                  {languageOptions.map((opt) => {
                    const isSelected = language === opt.code;
                    return (
                      <TouchableOpacity
                        key={opt.code}
                        style={[
                          styles.modalItem,
                          isSelected && styles.modalItemSelected,
                          !opt.supported && styles.modalItemDisabled,
                        ]}
                        onPress={() => opt.supported && handleSelectLanguage(opt.code)}
                        disabled={!opt.supported}
                        activeOpacity={0.75}
                      >
                        <View style={styles.modalItemContent}>
                          <View style={styles.modalItemTitleRow}>
                            <Text style={[styles.modalItemTitle, isSelected && styles.modalItemTitleSelected]}>
                              {opt.native} ({opt.label})
                            </Text>
                            {!opt.supported && (
                              <View style={styles.comingSoonBadge}>
                                <Text style={styles.comingSoonBadgeText}>COMING SOON</Text>
                              </View>
                            )}
                          </View>
                        </View>
                        {isSelected && (
                          <View style={styles.checkCircle}>
                            <MizanIcon name="check" size={14} color={colors.white} />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ── MADHHAB MODAL ── */}
      <Modal
        visible={madhhabModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMadhhabModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setMadhhabModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>Madhhab Preference</Text>
                    <Text style={styles.modalSubtitle}>School of Islamic Jurisprudence for Rule Engines</Text>
                  </View>
                  <TouchableOpacity onPress={() => setMadhhabModalVisible(false)}>
                    <MizanIcon name="close-circle" size={24} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalList}>
                  {madhhabOptions.map((opt) => {
                    const isSelected = madhhab.toUpperCase() === opt.code;
                    const desc = MadhhabProvider.getDescription(opt.code);
                    return (
                      <TouchableOpacity
                        key={opt.code}
                        style={[styles.modalItem, isSelected && styles.modalItemSelected]}
                        onPress={() => handleSelectMadhhab(opt.code)}
                        activeOpacity={0.75}
                      >
                        <View style={styles.modalItemContent}>
                          <View style={styles.modalItemTitleRow}>
                            <Text style={[styles.modalItemTitle, isSelected && styles.modalItemTitleSelected]}>
                              {opt.label}
                            </Text>
                            {opt.isDefault && (
                              <View style={styles.defaultBadge}>
                                <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                              </View>
                            )}
                          </View>
                          <Text style={styles.modalItemDesc}>{desc}</Text>
                        </View>
                        {isSelected && (
                          <View style={styles.checkCircle}>
                            <MizanIcon name="check" size={14} color={colors.white} />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ── CURRENCY MODAL ── */}
      <Modal
        visible={currencyModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCurrencyModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setCurrencyModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>Default Currency</Text>
                    <Text style={styles.modalSubtitle}>Global monetary symbol &amp; formatting preference</Text>
                  </View>
                  <TouchableOpacity onPress={() => setCurrencyModalVisible(false)}>
                    <MizanIcon name="close-circle" size={24} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>

                <View style={styles.searchContainer}>
                  <MizanIcon name="search" size={18} color={colors.textMuted} />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search currency code or name..."
                    placeholderTextColor={colors.textMuted}
                    value={currencySearch}
                    onChangeText={setCurrencySearch}
                  />
                  {currencySearch.length > 0 && (
                    <TouchableOpacity onPress={() => setCurrencySearch('')}>
                      <MizanIcon name="close-circle" size={18} color={colors.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>

                <FlatList
                  data={filteredCurrencies}
                  keyExtractor={(item) => item.code}
                  style={styles.modalList}
                  renderItem={({ item }) => {
                    const isSelected = currency.toUpperCase() === item.code;
                    return (
                      <TouchableOpacity
                        style={[styles.modalItem, isSelected && styles.modalItemSelected]}
                        onPress={() => handleSelectCurrency(item.code)}
                        activeOpacity={0.75}
                      >
                        <View style={styles.currencyIconBox}>
                          <Text style={styles.currencySymbolText}>{item.symbol}</Text>
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <Text style={[styles.modalItemTitle, isSelected && styles.modalItemTitleSelected]}>
                            {item.code} — {item.name}
                          </Text>
                        </View>
                        {isSelected && (
                          <View style={styles.checkCircle}>
                            <MizanIcon name="check" size={14} color={colors.white} />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: 110,
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    borderRadius: borderRadius.md,
  },
  toastText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13,
    color: colors.white,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  avatar: {
    marginRight: spacing.md,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontFamily: typography.heading,
    fontSize: 20,
    color: colors.textPrimary,
  },
  email: {
    fontFamily: typography.body,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  badge: {
    marginTop: 6,
  },
  editBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  premiumBanner: {
    backgroundColor: colors.goldTint,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderGold,
    marginBottom: spacing.xl,
  },
  premiumContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  premiumTitle: {
    fontFamily: typography.headingMedium,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  premiumSubtitle: {
    fontFamily: typography.body,
    fontSize: 12.5,
    color: colors.goldText,
  },
  starBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontFamily: typography.bodyBold,
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    padding: spacing.md,
  },
  settingsRowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.emeraldTint,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  settingsTitle: {
    flexShrink: 1,
    fontFamily: typography.bodyMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  settingsRowRight: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingsValue: {
    fontFamily: typography.bodySemiBold,
    fontSize: 13.5,
    color: colors.goldText,
  },
  divider: {
    marginVertical: 0,
    marginHorizontal: spacing.md,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.errorTint,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(200, 35, 51, 0.25)',
    marginBottom: spacing.lg,
    gap: 8,
  },
  logoutText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 15,
    color: colors.error,
  },
  versionText: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },

  /* ── Modals ── */
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: typography.heading,
    fontSize: 20,
    color: colors.textPrimary,
  },
  modalSubtitle: {
    fontFamily: typography.body,
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalList: {
    marginTop: 8,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalItemSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.emeraldTint,
  },
  modalItemDisabled: {
    opacity: 0.5,
  },
  modalItemContent: {
    flex: 1,
    marginRight: 12,
  },
  modalItemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalItemTitle: {
    fontFamily: typography.bodySemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  modalItemTitleSelected: {
    color: colors.primary,
  },
  modalItemDesc: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 17,
  },
  defaultBadge: {
    backgroundColor: colors.goldTint,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  defaultBadgeText: {
    color: colors.goldText,
    fontSize: 10,
    fontFamily: typography.bodyBold,
  },
  comingSoonBadge: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  comingSoonBadgeText: {
    color: colors.textMuted,
    fontSize: 9,
    fontFamily: typography.bodyBold,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.background,
    borderRadius: borderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: typography.body,
    fontSize: 14,
  },
  currencyIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.goldTint,
    borderWidth: 1,
    borderColor: colors.borderGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencySymbolText: {
    color: colors.goldText,
    fontSize: 16,
    fontFamily: typography.bodyBold,
  },
});
