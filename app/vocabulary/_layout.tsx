import { Stack } from 'expo-router';
import { COLORS } from '@/utils/constants';

export default function VocabularyLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerTitleStyle: {
          fontSize: 18,
          fontWeight: '700',
          color: COLORS.text,
        },
        headerTintColor: COLORS.primary,
      }}
    >
      <Stack.Screen name="[id]" options={{ title: '단어 상세' }} />
      <Stack.Screen name="review" options={{ title: '복습' }} />
    </Stack>
  );
}
