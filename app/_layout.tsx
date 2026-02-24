import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';
import { initializeDatabase } from '@/db/client';
import {
  configureGoogleSignIn,
  restoreSignIn,
} from '@/services/auth/authService';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { tokenStorage } from '@/services/auth/tokenStorage';

export default function RootLayout() {
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    initializeDatabase();
    configureGoogleSignIn();
    useSettingsStore.getState().loadSettings();

    tokenStorage.getOpenAIKey().then((key) => {
      useSettingsStore.getState().setOpenAIApiKey(key);
    });

    // Restore previous Google Sign-In session (no Firebase needed)
    restoreSignIn().then((user) => {
      setUser(user);
    });
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="scan"
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="vocabulary" />
      </Stack>
      <Toast />
    </>
  );
}
