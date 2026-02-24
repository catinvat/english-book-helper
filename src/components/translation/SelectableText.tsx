import { useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import type { ParagraphTranslation, WordInfo } from '@/types/scan';
import { COLORS, SPACING, FONT_SIZE } from '@/utils/constants';

interface Props {
  paragraph: ParagraphTranslation;
  onWordPress: (word: string, sentence: string, cachedInfo?: WordInfo) => void;
  viewMode: 'original' | 'translation' | 'both';
}

export function SelectableText({ paragraph, onWordPress, viewMode }: Props) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const tokens = paragraph.originalText.split(/(\s+)/);

  const handleWordPress = (token: string, index: number) => {
    const cleanWord = token.replace(/[.,!?;:'"()\[\]{}""''—–-]/g, '');
    if (!cleanWord) return;

    setSelectedIndex(index);

    const cached = paragraph.words.find(
      (w) => w.word.toLowerCase() === cleanWord.toLowerCase() ||
             w.lemma.toLowerCase() === cleanWord.toLowerCase()
    );

    onWordPress(cleanWord, paragraph.originalText, cached);
  };

  return (
    <View style={styles.container}>
      {(viewMode === 'original' || viewMode === 'both') && (
        <Text style={styles.originalText}>
          {tokens.map((token, index) => {
            if (/^\s+$/.test(token)) return token;
            return (
              <Text
                key={index}
                onPress={() => handleWordPress(token, index)}
                style={[
                  styles.word,
                  selectedIndex === index && styles.selectedWord,
                ]}
              >
                {token}
              </Text>
            );
          })}
        </Text>
      )}
      {(viewMode === 'translation' || viewMode === 'both') && (
        <Text style={styles.translatedText}>{paragraph.translatedText}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  originalText: {
    fontSize: FONT_SIZE.md,
    lineHeight: 28,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  word: {
    color: COLORS.text,
  },
  selectedWord: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primary,
    fontWeight: '600',
    borderRadius: 4,
  },
  translatedText: {
    fontSize: FONT_SIZE.md,
    lineHeight: 26,
    color: COLORS.textSecondary,
  },
});
