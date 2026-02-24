import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { scanHistoryRepo } from '@/db/repositories/scanHistoryRepo';
import { vocabularyRepo } from '@/db/repositories/vocabularyRepo';
import { useAuthStore } from '@/stores/authStore';
import type { ScanHistory, VocabularyStatus } from '@/types/vocabulary';
import {
  COLORS,
  SPACING,
  FONT_SIZE,
  STATUS_COLORS,
  STATUS_LABELS,
} from '@/utils/constants';

export default function HomeScreen() {
  const [scans, setScans] = useState<ScanHistory[]>([]);
  const [stats, setStats] = useState<Record<VocabularyStatus, number>>({
    new: 0,
    learning: 0,
    review: 0,
    mastered: 0,
  });
  const [dueCount, setDueCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const loadData = useCallback(async () => {
    const [scanList, vocabStats, dueWords] = await Promise.all([
      scanHistoryRepo.findAll(10),
      vocabularyRepo.getCountByStatus(),
      vocabularyRepo.getDueForReview(1),
    ]);
    setScans(scanList);
    setStats(vocabStats);
    setDueCount(dueWords.length > 0 ? (await vocabularyRepo.getDueForReview(100)).length : 0);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const totalWords =
    stats.new + stats.learning + stats.review + stats.mastered;

  return (
    <View style={styles.container}>
      <FlatList
        data={scans}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <Text style={styles.greeting}>
              {user?.displayName
                ? `${user.displayName}님, 안녕하세요!`
                : '안녕하세요!'}
            </Text>

            {/* Stats Cards */}
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { borderLeftColor: COLORS.primary }]}>
                <Text style={styles.statNumber}>{totalWords}</Text>
                <Text style={styles.statLabel}>저장된 단어</Text>
              </View>
              <View
                style={[
                  styles.statCard,
                  { borderLeftColor: COLORS.secondary },
                ]}
              >
                <Text style={styles.statNumber}>{stats.mastered}</Text>
                <Text style={styles.statLabel}>완료</Text>
              </View>
              <View
                style={[
                  styles.statCard,
                  { borderLeftColor: COLORS.warning },
                ]}
              >
                <Text style={styles.statNumber}>{dueCount}</Text>
                <Text style={styles.statLabel}>복습 예정</Text>
              </View>
            </View>

            {/* Review Button */}
            {dueCount > 0 && (
              <TouchableOpacity
                style={styles.reviewBanner}
                onPress={() => router.push('/vocabulary/review')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="refresh-circle"
                  size={28}
                  color={COLORS.surface}
                />
                <View style={styles.reviewBannerText}>
                  <Text style={styles.reviewBannerTitle}>
                    복습할 단어가 {dueCount}개 있어요!
                  </Text>
                  <Text style={styles.reviewBannerSub}>
                    지금 복습 시작하기
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={COLORS.surface}
                />
              </TouchableOpacity>
            )}

            <Text style={styles.sectionTitle}>최근 스캔</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.scanCard}
            onPress={() =>
              router.push({
                pathname: '/scan/result',
                params: {
                  scanId: item.id.toString(),
                  imageUri: item.imageUri,
                },
              })
            }
            activeOpacity={0.7}
          >
            <Image
              source={{ uri: item.imageUri }}
              style={styles.scanImage}
            />
            <View style={styles.scanInfo}>
              <Text style={styles.scanTitle} numberOfLines={1}>
                {item.bookTitle || '제목 없음'}
              </Text>
              <Text style={styles.scanDate}>
                {new Date(item.createdAt).toLocaleDateString('ko-KR')}
              </Text>
              {item.aiModel && (
                <Text style={styles.scanModel}>{item.aiModel}</Text>
              )}
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.textLight}
            />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="camera-outline"
              size={64}
              color={COLORS.textLight}
            />
            <Text style={styles.emptyText}>
              아직 스캔한 페이지가 없어요
            </Text>
            <Text style={styles.emptySubtext}>
              하단의 스캔 탭을 눌러 시작하세요
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  greeting: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    borderLeftWidth: 4,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  statNumber: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  reviewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  reviewBannerText: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  reviewBannerTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.surface,
  },
  reviewBannerSub: {
    fontSize: FONT_SIZE.xs,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    marginTop: SPACING.sm,
  },
  scanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  scanImage: {
    width: 60,
    height: 80,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  scanInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  scanTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  scanDate: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  scanModel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.primary,
    marginTop: 2,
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
  emptySubtext: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
  },
});
