import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { WordTranslation, WordInfo } from '@/types/scan';
import { COLORS, SPACING, FONT_SIZE } from '@/utils/constants';

interface Props {
  visible: boolean;
  word: string;
  wordInfo: WordTranslation | WordInfo | null;
  isLoading: boolean;
  onClose: () => void;
  onSave: () => void;
  isSaving: boolean;
}

export function WordPopover({
  visible,
  word,
  wordInfo,
  isLoading,
  onClose,
  onSave,
  isSaving,
}: Props) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          style={styles.popover}
          activeOpacity={1}
          onPress={() => {}}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.handle} />
          </View>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>번역 중...</Text>
            </View>
          ) : wordInfo ? (
            <View style={styles.content}>
              {/* Word */}
              <Text style={styles.word}>{wordInfo.word}</Text>

              {/* Phonetic & POS */}
              <View style={styles.infoRow}>
                {wordInfo.phonetic && (
                  <Text style={styles.phonetic}>{wordInfo.phonetic}</Text>
                )}
                {wordInfo.partOfSpeech && (
                  <View style={styles.posBadge}>
                    <Text style={styles.posText}>
                      {wordInfo.partOfSpeech}
                    </Text>
                  </View>
                )}
              </View>

              {/* Korean Meaning */}
              <View style={styles.meaningSection}>
                <Text style={styles.meaningLabel}>뜻</Text>
                <Text style={styles.meaningKo}>{wordInfo.meaningKo}</Text>
              </View>

              {/* English Definition */}
              {wordInfo.meaningEn && (
                <View style={styles.meaningSection}>
                  <Text style={styles.meaningLabel}>영영 정의</Text>
                  <Text style={styles.meaningEn}>{wordInfo.meaningEn}</Text>
                </View>
              )}

              {/* Example */}
              {'exampleSentence' in wordInfo && wordInfo.exampleSentence && (
                <View style={styles.meaningSection}>
                  <Text style={styles.meaningLabel}>예문</Text>
                  <Text style={styles.example}>
                    {wordInfo.exampleSentence}
                  </Text>
                  {'exampleTranslation' in wordInfo &&
                    wordInfo.exampleTranslation && (
                      <Text style={styles.exampleTrans}>
                        {wordInfo.exampleTranslation}
                      </Text>
                    )}
                </View>
              )}

              {/* Save Button */}
              <TouchableOpacity
                style={styles.saveButton}
                onPress={onSave}
                disabled={isSaving}
                activeOpacity={0.8}
              >
                {isSaving ? (
                  <ActivityIndicator color={COLORS.surface} size="small" />
                ) : (
                  <>
                    <Ionicons
                      name="bookmark"
                      size={20}
                      color={COLORS.surface}
                    />
                    <Text style={styles.saveText}>단어장에 저장</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.loadingContainer}>
              <Text style={styles.errorText}>
                번역 정보를 가져올 수 없습니다
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  popover: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
  errorText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.error,
  },
  content: {
    paddingHorizontal: SPACING.lg,
  },
  word: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  phonetic: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
  posBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  posText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.primary,
    fontWeight: '600',
  },
  meaningSection: {
    marginBottom: SPACING.md,
  },
  meaningLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textLight,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  meaningKo: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  meaningEn: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  example: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  exampleTrans: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    elevation: 2,
  },
  saveText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.surface,
  },
});
