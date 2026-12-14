import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../../src/components/layout/SafeScreen';
import { Header } from '../../src/components/layout/Header';
import { MizanIcon } from '../../src/components/ui/MizanIcon';
import { useHistoryStore, CalculationType, HistoryEntry } from '../../src/stores/history.store';
import { colors } from '../../src/constants/colors';
import { typography } from '../../src/constants/typography';
import { spacing, borderRadius } from '../../src/constants/spacing';

type FilterType = 'all' | CalculationType;

export default function HistoryTab() {
  const router = useRouter();
  const { entries, load, remove, isLoaded } = useHistoryStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const confirmDelete = (id: string) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this calculation?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => remove(id) },
      ]
    );
  };

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.type !== filter) return false;

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const dateStr = new Date(entry.date).toLocaleDateString().toLowerCase();

        if (entry.type === 'zakat') {
          const cats = entry.categories?.join(', ').toLowerCase() || '';
          if (!cats.includes(query) && !dateStr.includes(query) && !entry.type.includes(query)) return false;
        } else {
          if (!dateStr.includes(query) && !entry.type.includes(query)) return false;
        }
      }

      return true;
    });
  }, [entries, filter, searchQuery]);

  const renderItem = ({ item }: { item: HistoryEntry }) => {
    const isZakat = item.type === 'zakat';
    const dateStr = new Date(item.date).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/history/${item.id}`)}
        onLongPress={() => confirmDelete(item.id)}
        delayLongPress={500}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.badgeContainer, isZakat ? styles.badgeGold : styles.badgeEmerald]}>
            <Text style={[styles.badgeText, { color: isZakat ? colors.goldText : colors.primary }]}>
              {item.type.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.dateText}>{dateStr}</Text>
          <View style={{ marginLeft: 'auto' }}>
            <MizanIcon name="pdf" size={16} color={colors.textMuted} accentColor={colors.secondary} />
          </View>
        </View>

        <View style={styles.cardBody}>
          {isZakat ? (
            <>
              <Text style={styles.subtitleText} numberOfLines={1}>
                {item.categories?.join(', ')}
              </Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>Nisab: {item.nisabMet ? 'Met ✓' : 'Below'}</Text>
                <Text style={styles.summaryTextBold}>
                  Total Zakat: {item.currency} {item.totalZakat?.toLocaleString()}
                </Text>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.subtitleText}>
                {item.heirCount} Heirs · {item.madhhab}
              </Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryTextBold}>
                  Net Estate: {item.netEstate?.toLocaleString()}
                </Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.chevron}>
          <MizanIcon name="chevron-right" size={18} color={colors.textMuted} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <MizanIcon name="history" size={34} color={colors.primary} accentColor={colors.secondary} duotone />
      </View>
      <Text style={styles.emptyText}>No calculations yet</Text>
      <Text style={styles.emptySubtext}>
        Your saved Zakat calculations and PDF reports will appear here.
      </Text>
    </View>
  );

  return (
    <SafeScreen edges={['top', 'left', 'right']}>
      <Header title="Zakat History" showBack={false} />

      <View style={styles.headerContainer}>
        <View style={styles.searchContainer}>
          <View style={styles.searchIcon}>
            <MizanIcon name="search" size={18} color={colors.textMuted} accentColor={colors.secondary} />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Search saved calculations..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MizanIcon name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filterContainer}>
          {(['all', 'zakat'] as FilterType[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
              onPress={() => setFilter(f)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f === 'all' ? 'All' : 'Zakat'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={isLoaded ? renderEmpty : null}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    height: 44,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: typography.body,
    fontSize: 14,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textSecondary,
    fontFamily: typography.bodySemiBold,
    fontSize: 12,
  },
  filterTextActive: {
    color: colors.white,
  },
  listContainer: {
    padding: spacing.md,
    flexGrow: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    flexDirection: 'column',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0A2218',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    paddingRight: spacing.lg,
  },
  badgeContainer: {
    marginRight: spacing.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeGold: {
    backgroundColor: colors.goldTint,
    borderColor: colors.borderGold,
  },
  badgeEmerald: {
    backgroundColor: colors.emeraldTint,
    borderColor: colors.border,
  },
  badgeText: {
    fontFamily: typography.bodyBold,
    fontSize: 10.5,
  },
  dateText: {
    fontFamily: typography.body,
    fontSize: 12,
    color: colors.textMuted,
  },
  cardBody: {
    paddingRight: spacing.lg,
  },
  subtitleText: {
    fontFamily: typography.bodySemiBold,
    fontSize: 14.5,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryText: {
    fontFamily: typography.body,
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryTextBold: {
    fontFamily: typography.bodyBold,
    fontSize: 14,
    color: colors.primary,
  },
  chevron: {
    position: 'absolute',
    right: spacing.md,
    top: '50%',
    marginTop: -9,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: typography.headingMedium,
    fontSize: 19,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontFamily: typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
    lineHeight: 20,
  },
});
