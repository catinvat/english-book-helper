import { Stack } from 'expo-router';
import { COLORS } from '@/utils/constants';

export default function ScanLayout() {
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
      <Stack.Screen
        name="camera"
        options={{ title: '스캔', headerShown: false }}
      />
      <Stack.Screen name="preview" options={{ title: '미리보기' }} />
      <Stack.Screen name="result" options={{ title: '번역 결과' }} />
    </Stack>
  );
}
