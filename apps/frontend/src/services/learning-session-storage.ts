import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const storageKey = 'mam-tri-thuc.learning-session';

export type SavedLearningSession = {
  childId: string;
  lessonVersionId: string;
  sessionId: string;
  questionIndex: number;
  clientAttemptId: string;
  answer: string;
};

export async function getSavedLearningSession(): Promise<SavedLearningSession | null> {
  const value =
    Platform.OS === 'web'
      ? globalThis.localStorage?.getItem(storageKey)
      : await SecureStore.getItemAsync(storageKey);
  if (!value) return null;
  try {
    return JSON.parse(value) as SavedLearningSession;
  } catch {
    return null;
  }
}

export async function saveLearningSession(value: SavedLearningSession) {
  const serialized = JSON.stringify(value);
  if (Platform.OS === 'web') globalThis.localStorage?.setItem(storageKey, serialized);
  else await SecureStore.setItemAsync(storageKey, serialized);
}

export async function clearLearningSession() {
  if (Platform.OS === 'web') globalThis.localStorage?.removeItem(storageKey);
  else await SecureStore.deleteItemAsync(storageKey);
}
