import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '@/services/auth/authService';
import { tokenStorage } from '@/services/auth/tokenStorage';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { AI_MODELS, type AIModelId } from '@/types/scan';
import { COLORS, SPACING, FONT_SIZE } from '@/utils/constants';

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const reset = useAuthStore((s) => s.reset);
  const { selectedModel, setSelectedModel, openaiApiKey, setOpenAIApiKey } =
    useSettingsStore();
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (openaiApiKey) {
      setApiKeyInput(openaiApiKey);
    }
  }, [openaiApiKey]);

  const handleSaveApiKey = async () => {
    if (apiKeyInput.trim()) {
      await tokenStorage.saveOpenAIKey(apiKeyInput.trim());
      setOpenAIApiKey(apiKeyInput.trim());
      Alert.alert('저장됨', 'OpenAI API 키가 저장되었습니다.');
    } else {
      await tokenStorage.deleteOpenAIKey();
      setOpenAIApiKey(null);
      Alert.alert('삭제됨', 'OpenAI API 키가 삭제되었습니다.');
    }
  };

  const handleSignOut = async () => {
    Alert.alert('로그아웃', '정말 로그아웃하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          reset();
          router.replace('/login');
        },
      },
    ]);
  };

  const isOpenAIModel = AI_MODELS.find(
    (m) => m.id === selectedModel
  )?.provider === 'openai';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Profile Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>계정</Text>
        <View style={styles.profileCard}>
          {user?.photoUrl ? (
            <Image
              source={{ uri: user.photoUrl }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons
                name="person"
                size={28}
                color={COLORS.textLight}
              />
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {user?.displayName ?? '사용자'}
            </Text>
            <Text style={styles.profileEmail}>{user?.email ?? ''}</Text>
          </View>
        </View>
      </View>

      {/* Model Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>AI 모델</Text>
        {AI_MODELS.map((model) => (
          <TouchableOpacity
            key={model.id}
            style={[
              styles.modelOption,
              selectedModel === model.id && styles.modelOptionSelected,
            ]}
            onPress={() => setSelectedModel(model.id)}
            activeOpacity={0.7}
          >
            <View style={styles.modelInfo}>
              <Text
                style={[
                  styles.modelName,
                  selectedModel === model.id &&
                    styles.modelNameSelected,
                ]}
              >
                {model.name}
              </Text>
              <Text style={styles.modelDescription}>
                {model.description}
              </Text>
            </View>
            {selectedModel === model.id && (
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={COLORS.primary}
              />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* OpenAI API Key */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>OpenAI API Key</Text>
        <Text style={styles.sectionDescription}>
          GPT 모델을 사용하려면 OpenAI API 키가 필요합니다
        </Text>
        <View style={styles.apiKeyRow}>
          <TextInput
            style={styles.apiKeyInput}
            placeholder="sk-..."
            placeholderTextColor={COLORS.textLight}
            value={apiKeyInput}
            onChangeText={setApiKeyInput}
            secureTextEntry={!showApiKey}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity
            onPress={() => setShowApiKey(!showApiKey)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={showApiKey ? 'eye-off' : 'eye'}
              size={20}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.saveKeyButton}
          onPress={handleSaveApiKey}
        >
          <Text style={styles.saveKeyText}>저장</Text>
        </TouchableOpacity>
        {isOpenAIModel && !openaiApiKey && (
          <Text style={styles.warningText}>
            OpenAI 모델을 선택했지만 API 키가 설정되지 않았습니다
          </Text>
        )}
      </View>

      {/* Sign Out */}
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={handleSignOut}
        activeOpacity={0.7}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color={COLORS.error}
        />
        <Text style={styles.signOutText}>로그아웃</Text>
      </TouchableOpacity>

      <Text style={styles.version}>English Book Helper v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  sectionDescription: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  profileName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  profileEmail: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  modelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.xs,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  modelOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  modelInfo: {
    flex: 1,
  },
  modelName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  modelNameSelected: {
    color: COLORS.primary,
  },
  modelDescription: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  apiKeyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
  },
  apiKeyInput: {
    flex: 1,
    height: 48,
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
  },
  eyeButton: {
    padding: SPACING.xs,
  },
  saveKeyButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  saveKeyText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.surface,
  },
  warningText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.warning,
    marginTop: SPACING.xs,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.error + '30',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  signOutText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.error,
  },
  version: {
    textAlign: 'center',
    fontSize: FONT_SIZE.sm,
    color: COLORS.textLight,
  },
});
