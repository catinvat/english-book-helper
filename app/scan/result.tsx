import { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Toast from 'react-native-toast-message';
import { PageTranslationView } from '@/components/translation/PageTranslation';
import { WordPopover } from '@/components/translation/WordPopover';
import { aiService } from '@/services/ai/aiService';
import { scanHistoryRepo } from '@/db/repositories/scanHistoryRepo';
import { vocabularyRepo } from '@/db/repositories/vocabularyRepo';
import { imageToBase64, saveImageLocally } from '@/utils/imageUtils';
import { useSettingsStore } from '@/stores/settingsStore';
import type {
  PageTranslation,
  WordTranslation,
  WordInfo,
} from '@/types/scan';
import { COLORS, SPACING, FONT_SIZE } from '@/utils/constants';

export default function ResultScreen() {
  const { imageUri, scanId } = useLocalSearchParams<{
    imageUri: string;
    scanId?: string;
  }>();
  const [translation, setTranslation] = useState<PageTranslation | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showImage, setShowImage] = useState(false);
  const [currentScanId, setCurrentScanId] = useState<number | null>(
    scanId ? parseInt(scanId) : null
  );

  // Word popover state
  const [popoverVisible, setPopoverVisible] = useState(false);
  const [selectedWord, setSelectedWord] = useState('');
  const [wordInfo, setWordInfo] = useState<
    WordTranslation | WordInfo | null
  >(null);
  const [isWordLoading, setIsWordLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentSentence, setCurrentSentence] = useState('');

  useEffect(() => {
    loadTranslation();
  }, []);

  const loadTranslation = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check if we have a cached translation
      if (scanId) {
        const scan = await scanHistoryRepo.findById(parseInt(scanId));
        if (scan?.translatedText) {
          try {
            const cached = JSON.parse(scan.translatedText);
            setTranslation(cached);
            setIsLoading(false);
            return;
          } catch {}
        }
      }

      if (!imageUri) {
        throw new Error('이미지가 없습니다.');
      }

      // Save image locally
      const savedUri = await saveImageLocally(imageUri);

      // Convert to base64 and translate
      const base64 = await imageToBase64(imageUri);
      const result = await aiService.translatePage(base64);

      // Save to scan history
      const model = useSettingsStore.getState().selectedModel;
      const id = await scanHistoryRepo.create({
        imageUri: savedUri,
        originalText: result.paragraphs
          .map((p) => p.originalText)
          .join('\n\n'),
        translatedText: JSON.stringify(result),
        bookTitle: result.pageTitle,
        pageNumber: result.pageNumber,
        aiModel: model,
      });

      setCurrentScanId(id);
      setTranslation(result);
    } catch (err: any) {
      setError(err.message || '번역 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWordPress = async (
    word: string,
    sentence: string,
    cachedInfo?: WordInfo
  ) => {
    setSelectedWord(word);
    setCurrentSentence(sentence);
    setPopoverVisible(true);

    if (cachedInfo) {
      setWordInfo(cachedInfo);
      setIsWordLoading(false);
      return;
    }

    setIsWordLoading(true);
    setWordInfo(null);

    try {
      const result = await aiService.translateWord(word, sentence);
      setWordInfo(result);
    } catch {
      setWordInfo(null);
    } finally {
      setIsWordLoading(false);
    }
  };

  const handleSaveWord = async () => {
    if (!wordInfo || !currentScanId) return;

    setIsSaving(true);
    try {
      const result = await vocabularyRepo.saveWord(
        {
          word: wordInfo.word,
          lemma: wordInfo.lemma,
          phonetic: wordInfo.phonetic || null,
          partOfSpeech: wordInfo.partOfSpeech || null,
          meaningKo: wordInfo.meaningKo,
          meaningEn: wordInfo.meaningEn || null,
          contextSentence: currentSentence,
          bookTitle: translation?.pageTitle || null,
          pageImageUri: imageUri || null,
        },
        currentScanId
      );

      setPopoverVisible(false);

      if (result.action === 're-encounter') {
        Toast.show({
          type: 'info',
          text1: '이미 저장된 단어입니다',
          text2: `"${result.word.word}" ${result.word.encounterCount}회 발견! 복습 예정에 추가됨`,
          visibilityTime: 3000,
        });
      } else {
        Toast.show({
          type: 'success',
          text1: '단어장에 저장됨',
          text2: `"${result.word.word}" 저장 완료`,
          visibilityTime: 2000,
        });
      }
    } catch (err: any) {
      Toast.show({
        type: 'error',
        text1: '저장 실패',
        text2: err.message || '다시 시도해주세요',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>AI가 페이지를 분석하고 있어요...</Text>
        <Text style={styles.loadingSubtext}>잠시만 기다려주세요</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>!</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={loadTranslation}
        >
          <Text style={styles.retryText}>다시 시도</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Image Toggle */}
      {imageUri && showImage && (
        <TouchableOpacity
          style={styles.imageOverlay}
          onPress={() => setShowImage(false)}
          activeOpacity={1}
        >
          <Image
            source={{ uri: imageUri }}
            style={styles.fullImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      )}

      {/* Image Toggle Button */}
      <TouchableOpacity
        style={styles.imageToggle}
        onPress={() => setShowImage(!showImage)}
      >
        <Text style={styles.imageToggleText}>
          {showImage ? '번역 보기' : '원본 이미지'}
        </Text>
      </TouchableOpacity>

      {/* Translation Content */}
      {translation && (
        <PageTranslationView
          translation={translation}
          onWordPress={handleWordPress}
        />
      )}

      {/* Word Popover */}
      <WordPopover
        visible={popoverVisible}
        word={selectedWord}
        wordInfo={wordInfo}
        isLoading={isWordLoading}
        onClose={() => setPopoverVisible(false)}
        onSave={handleSaveWord}
        isSaving={isSaving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
  errorIcon: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.error,
    width: 72,
    height: 72,
    lineHeight: 72,
    textAlign: 'center',
    borderRadius: 36,
    backgroundColor: COLORS.error + '15',
    marginBottom: SPACING.sm,
  },
  errorText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.error,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: SPACING.lg,
    borderRadius: 10,
    marginTop: SPACING.md,
  },
  retryText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.surface,
  },
  imageToggle: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
  },
  imageToggleText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
    zIndex: 10,
    justifyContent: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
});
