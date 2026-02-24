import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SelectableText } from './SelectableText';
import type { PageTranslation as PageTranslationType, WordInfo } from '@/types/scan';
import { COLORS, SPACING, FONT_SIZE } from '@/utils/constants';

type ViewMode = 'original' | 'translation' | 'both';

interface Props {
  translation: PageTranslationType;
  onWordPress: (word: string, sentence: string, cachedInfo?: WordInfo) => void;
}

const VIEW_MODES: { mode: ViewMode; label: string }[] = [
  { mode: 'both', label: '양쪽' },
  { mode: 'original', label: '원문' },
  { mode: 'translation', label: '번역' },
];

export function PageTranslationView({ translation, onWordPress }: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>('both');

  return (
    <View style={styles.container}>
      {/* Header */}
      {(translation.pageTitle || translation.pageNumber) && (
        <View style={styles.pageInfo}>
          {translation.pageTitle && (
            <Text style={styles.pageTitle}>{translation.pageTitle}</Text>
          )}
          {translation.pageNumber && (
            <Text style={styles.pageNumber}>
              p.{translation.pageNumber}
            </Text>
          )}
        </View>
      )}

      {/* View Mode Toggle */}
      <View style={styles.modeRow}>
        {VIEW_MODES.map((vm) => (
          <TouchableOpacity
            key={vm.mode}
            style={[
              styles.modeTab,
              viewMode === vm.mode && styles.modeTabActive,
            ]}
            onPress={() => setViewMode(vm.mode)}
          >
            <Text
              style={[
                styles.modeLabel,
                viewMode === vm.mode && styles.modeLabelActive,
              ]}
            >
              {vm.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {translation.paragraphs.map((paragraph, index) => (
          <SelectableText
            key={index}
            paragraph={paragraph}
            onWordPress={onWordPress}
            viewMode={viewMode}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  pageTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  pageNumber: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  modeRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  modeTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  modeTabActive: {
    backgroundColor: COLORS.primary,
  },
  modeLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modeLabelActive: {
    color: COLORS.surface,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
});
