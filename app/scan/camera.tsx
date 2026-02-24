import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { scanDocument } from '@/services/scanner/scannerService';
import { COLORS, FONT_SIZE } from '@/utils/constants';

export default function CameraScreen() {
  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const result = await scanDocument();

        if (!mounted) return;

        if (result.status === 'success' && result.imageUri) {
          router.replace({
            pathname: '/scan/preview',
            params: { imageUri: result.imageUri },
          });
        } else {
          router.back();
        }
      } catch (error) {
        if (mounted) {
          router.back();
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.text}>스캐너를 열고 있습니다...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    gap: 16,
  },
  text: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
});
