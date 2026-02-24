import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { vocabularyRepo } from '@/db/repositories/vocabularyRepo';
import type { Vocabulary, VocabularyStatus } from '@/types/vocabulary';
import {
  COLORS,
  SPACING,
  FONT_SIZE,
  STATUS_COLORS,
  STATUS_LABELS,
} from '@/utils/constants';

const FILTERS: { label: string; value: VocabularyStatus | null }[] = [
  { label: '전체', value: null },
  { label: '새 단어', value: 'new' },
  { label: '학습 중', value: 'learning' },
  { label: '복습', value: 'review' },
  { label: '완료', value: 'mastered' },
];

export default function VocabularyScreen() {
  const [words, setWords] = useState<Vocabulary[]>([]);
  const [filter, setFilter] = useState<VocabularyStatus | null>(null);
  const [search, setSearch] = useState('');
  const router = useRouter();

  const loadWords = useCallback(async () => {
    const result = await vocabularyRepo.findAll(
      filter ?? undefined,
      search || undefined
    );
    setWords(result);
  }, [filter, search]);

  useFocusEffect(
    useCallback(() => {
      loadWords();
    }, [loadWords])
  );

  const renderWord = ({ item }: { item: Vocabulary }) => (
    <TouchableOpacity
      style={styles.wordCard}
      onPress={() =>
        router.push({
          pathname: '/vocabulary/[id]',
          params: { id: item.id.toString() },
        })
      }
      activeOpacity={0.7}
    >
      <View style={styles.wordHeader}>
        <Text style={styles.word}>{item.word}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: STATUS_COLORS[item.status] + '20' },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: STATUS_COLORS[item.status] },
            ]}
          >
            {STATUS_LABELS[item.status]}
          </Text>
        </View>
      </View>
      {item.phonetic && (
        <Text style={styles.phonetic}>{item.phonetic}</Text>
      )}
      <Text style={styles.meaning} numberOfLines={1}>
        {item.meaningKo}
      </Text>
      {item.contextSentence && (
        <Text style={styles.context} numberOfLines={1}>
          {item.contextSentence}
        </Text>
      )}
      {item.encounterCount > 1 && (
        <Text style={styles.encounter}>
          {item.encounterCount}회 발견
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={20}
          color={COLORS.textSecondary}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="단어 검색..."
          placeholderTextColor={COLORS.textLight}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={loadWords}
          returnKeyType="search"
        />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.label}
            style={[
              styles.filterTab,
              filter === f.value && styles.filterTabActive,
            ]}
            onPress={() => setFilter(f.value)}
          >
            <Text
              style={[
                styles.filterLabel,
                filter === f.value && styles.filterLabelActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Word List */}
      <FlatList
        data={words}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderWord}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="book-outline"
              size={48}
              color={COLORS.textLight}
            />
            <Text style={styles.emptyText}>저장된 단어가 없어요</Text>
          </View>
        }
      />

      {/* Review Button */}
      <TouchableOpacity
        style={styles.reviewButton}
        onPress={() => router.push('/vocabulary/review')}
        activeOpacity={0.8}
      >
        <Ionicons name="refresh" size={24} color={COLORS.surface} />
        <Text style={styles.reviewButtonText}>복습 시작</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    borderRadius: 12,
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: {
    marginRight: SPACING.xs,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
  },
  filterTab: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  filterLabelActive: {
    color: COLORS.surface,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  wordCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  wordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  word: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
  },
  phonetic: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  meaning: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  context: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: SPACING.xs,
  },
  encounter: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.primary,
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
  reviewButton: {
    position: 'absolute',
    bottom: 20,
    right: SPACING.md,
    left: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 16,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    gap: SPACING.sm,
  },
  reviewButtonText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.surface,
  },
});
