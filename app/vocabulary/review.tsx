import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { vocabularyRepo } from '@/db/repositories/vocabularyRepo';
import { reviewRepo } from '@/db/repositories/reviewRepo';
import {
  calculateNextReview,
  REVIEW_BUTTONS,
  type ReviewQuality,
} from '@/algorithms/sm2';
import type { Vocabulary } from '@/types/vocabulary';
import { COLORS, SPACING, FONT_SIZE } from '@/utils/constants';

export default function ReviewScreen() {
  const [cards, setCards] = useState<Vocabulary[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const flipAnim = useState(new Animated.Value(0))[0];
  const router = useRouter();

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    const [dueWords, newWords] = await Promise.all([
      vocabularyRepo.getDueForReview(15),
      vocabularyRepo.getNewWords(5),
    ]);

    const allCards = [...dueWords, ...newWords];

    if (allCards.length === 0) {
      setIsComplete(true);
      return;
    }

    setCards(allCards);
    const id = await reviewRepo.createSession();
    setSessionId(id);
  };

  const currentCard = cards[currentIndex];

  const handleReveal = () => {
    setIsRevealed(true);
    Animated.spring(flipAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleRate = async (quality: ReviewQuality) => {
    if (!currentCard) return;

    const result = calculateNextReview(
      quality,
      currentCard.repetitions,
      currentCard.easeFactor,
      currentCard.interval
    );

    await vocabularyRepo.updateReview(currentCard.id, result);
    setScores([...scores, quality]);

    // Next card
    if (currentIndex + 1 < cards.length) {
      setCurrentIndex(currentIndex + 1);
      setIsRevealed(false);
      flipAnim.setValue(0);
    } else {
      // Session complete
      if (sessionId) {
        const correctCount = [...scores, quality].filter(
          (s) => s >= 3
        ).length;
        const avg =
          [...scores, quality].reduce((a, b) => a + b, 0) /
          (scores.length + 1);
        await reviewRepo.completeSession(
          sessionId,
          cards.length,
          correctCount,
          avg
        );
      }
      setIsComplete(true);
    }
  };

  if (isComplete) {
    const correctCount = scores.filter((s) => s >= 3).length;
    return (
      <View style={styles.completeContainer}>
        <View style={styles.completeIconCircle}>
          <Ionicons name="checkmark" size={48} color={COLORS.secondary} />
        </View>
        <Text style={styles.completeTitle}>복습 완료!</Text>
        {scores.length > 0 ? (
          <>
            <Text style={styles.completeStats}>
              {cards.length}개 중 {correctCount}개 정답
            </Text>
            <View style={styles.completeBar}>
              <View
                style={[
                  styles.completeBarFill,
                  {
                    width: `${(correctCount / cards.length) * 100}%`,
                  },
                ]}
              />
            </View>
          </>
        ) : (
          <Text style={styles.completeStats}>
            복습할 단어가 없습니다
          </Text>
        )}
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => router.back()}
        >
          <Text style={styles.doneButtonText}>돌아가기</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentCard) {
    return (
      <View style={styles.completeContainer}>
        <Text style={styles.completeStats}>카드를 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressRow}>
        <Text style={styles.progressText}>
          {currentIndex + 1} / {cards.length}
        </Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${((currentIndex + 1) / cards.length) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      {/* Card */}
      <TouchableOpacity
        style={styles.card}
        onPress={!isRevealed ? handleReveal : undefined}
        activeOpacity={isRevealed ? 1 : 0.9}
      >
        <Text style={styles.cardWord}>{currentCard.word}</Text>
        {currentCard.phonetic && (
          <Text style={styles.cardPhonetic}>{currentCard.phonetic}</Text>
        )}

        {currentCard.contextSentence && (
          <Text style={styles.cardContext} numberOfLines={3}>
            {currentCard.contextSentence}
          </Text>
        )}

        {isRevealed ? (
          <Animated.View
            style={[
              styles.answerSection,
              {
                opacity: flipAnim,
                transform: [
                  {
                    translateY: flipAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.divider} />
            <Text style={styles.meaningKo}>{currentCard.meaningKo}</Text>
            {currentCard.meaningEn && (
              <Text style={styles.meaningEn}>
                {currentCard.meaningEn}
              </Text>
            )}
            {currentCard.partOfSpeech && (
              <Text style={styles.pos}>{currentCard.partOfSpeech}</Text>
            )}
          </Animated.View>
        ) : (
          <View style={styles.tapHint}>
            <Ionicons
              name="eye-outline"
              size={24}
              color={COLORS.textLight}
            />
            <Text style={styles.tapHintText}>탭하여 뜻 보기</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Rating Buttons */}
      {isRevealed && (
        <View style={styles.ratingRow}>
          {REVIEW_BUTTONS.map((btn) => (
            <TouchableOpacity
              key={btn.quality}
              style={[
                styles.ratingButton,
                { backgroundColor: btn.color },
              ]}
              onPress={() => handleRate(btn.quality)}
              activeOpacity={0.8}
            >
              <Text style={styles.ratingText}>{btn.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  progressText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
    minWidth: 50,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.xl,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    marginBottom: SPACING.md,
  },
  cardWord: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  cardPhonetic: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  cardContext: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: SPACING.md,
    lineHeight: 24,
  },
  tapHint: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    gap: SPACING.xs,
  },
  tapHintText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textLight,
  },
  answerSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  divider: {
    width: 60,
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    marginBottom: SPACING.lg,
  },
  meaningKo: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
  },
  meaningEn: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 22,
  },
  pos: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textLight,
    marginTop: SPACING.sm,
    fontStyle: 'italic',
  },
  ratingRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingBottom: 20,
  },
  ratingButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ratingText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.surface,
  },
  completeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.xl,
  },
  completeIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.secondary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  completeTitle: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  completeStats: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  completeBar: {
    width: '80%',
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    marginBottom: SPACING.xl,
  },
  completeBarFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: 4,
  },
  doneButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: 12,
  },
  doneButtonText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.surface,
  },
});
