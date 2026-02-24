import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { vocabularyRepo } from '@/db/repositories/vocabularyRepo';
import type { Vocabulary } from '@/types/vocabulary';
import {
  COLORS,
  SPACING,
  FONT_SIZE,
  STATUS_COLORS,
  STATUS_LABELS,
} from '@/utils/constants';

export default function WordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [word, setWord] = useState<Vocabulary | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadWord();
  }, [id]);

  const loadWord = async () => {
    if (!id) return;
    const result = await vocabularyRepo.findById(parseInt(id));
    setWord(result ?? null);
  };

  const handleDelete = () => {
    Alert.alert('단어 삭제', '이 단어를 단어장에서 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          if (id) {
            await vocabularyRepo.deleteWord(parseInt(id));
            router.back();
          }
        },
      },
    ]);
  };

  if (!word) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.notFound}>단어를 찾을 수 없습니다</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Word Header */}
      <View style={styles.wordHeader}>
        <Text style={styles.word}>{word.word}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: STATUS_COLORS[word.status] + '20' },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: STATUS_COLORS[word.status] },
            ]}
          >
            {STATUS_LABELS[word.status]}
          </Text>
        </View>
      </View>

      {word.phonetic && (
        <Text style={styles.phonetic}>{word.phonetic}</Text>
      )}
      {word.partOfSpeech && (
        <View style={styles.posBadge}>
          <Text style={styles.posText}>{word.partOfSpeech}</Text>
        </View>
      )}

      {/* Meanings */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>한국어 뜻</Text>
        <Text style={styles.meaningKo}>{word.meaningKo}</Text>
      </View>

      {word.meaningEn && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>영영 정의</Text>
          <Text style={styles.meaningEn}>{word.meaningEn}</Text>
        </View>
      )}

      {/* Context */}
      {word.contextSentence && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>문맥 예문</Text>
          <Text style={styles.contextSentence}>
            {word.contextSentence}
          </Text>
          {word.contextTranslation && (
            <Text style={styles.contextTranslation}>
              {word.contextTranslation}
            </Text>
          )}
        </View>
      )}

      {/* Stats */}
      <View style={styles.statsSection}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{word.encounterCount}</Text>
          <Text style={styles.statLabel}>발견 횟수</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{word.repetitions}</Text>
          <Text style={styles.statLabel}>복습 횟수</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {word.interval}일
          </Text>
          <Text style={styles.statLabel}>간격</Text>
        </View>
      </View>

      {word.bookTitle && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>출처</Text>
          <Text style={styles.bookTitle}>{word.bookTitle}</Text>
        </View>
      )}

      {word.nextReviewDate && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>다음 복습</Text>
          <Text style={styles.reviewDate}>
            {new Date(word.nextReviewDate).toLocaleDateString('ko-KR')}
          </Text>
        </View>
      )}

      <Text style={styles.createdAt}>
        추가일: {new Date(word.createdAt).toLocaleDateString('ko-KR')}
      </Text>

      {/* Delete Button */}
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleDelete}
        activeOpacity={0.7}
      >
        <Ionicons name="trash-outline" size={20} color={COLORS.error} />
        <Text style={styles.deleteText}>단어 삭제</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFound: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
  wordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  word: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.text,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  phonetic: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  posBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: SPACING.sm,
  },
  posText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  section: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
  },
  sectionLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textLight,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: SPACING.xs,
  },
  meaningKo: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '600',
    color: COLORS.text,
  },
  meaningEn: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  contextSentence: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  contextTranslation: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  statsSection: {
    flexDirection: 'row',
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  statItem: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  bookTitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
  },
  reviewDate: {
    fontSize: FONT_SIZE.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
  createdAt: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: SPACING.lg,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.error + '30',
    gap: SPACING.sm,
  },
  deleteText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.error,
  },
});
