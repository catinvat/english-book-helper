import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';

export interface UserInfo {
  id: string;
  email: string;
  displayName: string | null;
  photoUrl: string | null;
}

// Google OAuth scope for Gemini API access
const GEMINI_SCOPE =
  'https://www.googleapis.com/auth/generative-language';

export function configureGoogleSignIn() {
  GoogleSignin.configure({
    webClientId: '869514392158-a5843lafst96nvcu771qn28329vi5ajh.apps.googleusercontent.com',
    offlineAccess: false,
    scopes: [GEMINI_SCOPE],
  });
}

export async function signInWithGoogle(): Promise<UserInfo> {
  await GoogleSignin.hasPlayServices();
  const response = await GoogleSignin.signIn();

  const user = response.data?.user;
  if (!user) {
    throw new Error('Google Sign-In failed: no user data');
  }

  return {
    id: user.id,
    email: user.email,
    displayName: user.name ?? null,
    photoUrl: user.photo ?? null,
  };
}

/**
 * Get the current OAuth access token for API calls.
 * This token is automatically refreshed by GoogleSignin.
 */
export async function getAccessToken(): Promise<string> {
  const tokens = await GoogleSignin.getTokens();
  return tokens.accessToken;
}

export async function signOut(): Promise<void> {
  try {
    await GoogleSignin.revokeAccess();
  } catch {
    // Ignore revoke errors
  }
  await GoogleSignin.signOut();
}

export async function getCurrentUser(): Promise<UserInfo | null> {
  const currentUser = GoogleSignin.getCurrentUser();
  if (!currentUser) return null;

  return {
    id: currentUser.user.id,
    email: currentUser.user.email,
    displayName: currentUser.user.name ?? null,
    photoUrl: currentUser.user.photo ?? null,
  };
}

/**
 * Check if user is already signed in (call on app start).
 * Returns user info if signed in, null otherwise.
 */
export async function restoreSignIn(): Promise<UserInfo | null> {
  const hasPreviousSignIn = GoogleSignin.hasPreviousSignIn();
  if (!hasPreviousSignIn) return null;

  try {
    // silentSignIn refreshes the session
    const response = await GoogleSignin.signInSilently();
    const user = response.data?.user;
    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      displayName: user.name ?? null,
      photoUrl: user.photo ?? null,
    };
  } catch {
    return null;
  }
}

export { statusCodes };
