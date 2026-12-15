import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, FirebaseError, getApp, getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuthModule from 'firebase/auth';
import { Auth, getAuth, initializeAuth } from 'firebase/auth';
import { Database, getDatabase } from 'firebase/database';
import { FirebaseStorage, getStorage } from 'firebase/storage';
import { strings, t } from '@/constants/i18n';
import { Language } from '@/types/domain';

export const REQUIRED_FIREBASE_ENV_VARS = [
  'EXPO_PUBLIC_FIREBASE_API_KEY',
  'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'EXPO_PUBLIC_FIREBASE_DATABASE_URL',
  'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'EXPO_PUBLIC_FIREBASE_APP_ID',
] as const;

export type RequiredFirebaseEnvVar = (typeof REQUIRED_FIREBASE_ENV_VARS)[number];

export interface FirebaseEnvValues {
  EXPO_PUBLIC_FIREBASE_API_KEY?: string;
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?: string;
  EXPO_PUBLIC_FIREBASE_DATABASE_URL?: string;
  EXPO_PUBLIC_FIREBASE_PROJECT_ID?: string;
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?: string;
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?: string;
  EXPO_PUBLIC_FIREBASE_APP_ID?: string;
}

function readProcessEnv(): FirebaseEnvValues {
  return {
    EXPO_PUBLIC_FIREBASE_API_KEY: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    EXPO_PUBLIC_FIREBASE_DATABASE_URL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL,
    EXPO_PUBLIC_FIREBASE_PROJECT_ID: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    EXPO_PUBLIC_FIREBASE_APP_ID: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  };
}

export function getMissingFirebaseEnvVars(
  env: FirebaseEnvValues = readProcessEnv()
): RequiredFirebaseEnvVar[] {
  return REQUIRED_FIREBASE_ENV_VARS.filter((key) => {
    const val = env[key];
    return !val || val.trim().length === 0;
  });
}

export function evaluateFirebaseConfiguration(env: FirebaseEnvValues = readProcessEnv()): {
  isConfigured: boolean;
  missingVars: RequiredFirebaseEnvVar[];
} {
  const missingVars = getMissingFirebaseEnvVars(env);
  return {
    isConfigured: missingVars.length === 0,
    missingVars,
  };
}

const initialConfigCheck = evaluateFirebaseConfiguration();
export const missingFirebaseEnvVars: RequiredFirebaseEnvVar[] = initialConfigCheck.missingVars;
export const isFirebaseConfigured: boolean = initialConfigCheck.isConfigured;

function buildFirebaseConfig() {
  const env = readProcessEnv();
  return {
    apiKey: env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() || '',
    authDomain: env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || '',
    databaseURL: env.EXPO_PUBLIC_FIREBASE_DATABASE_URL?.trim() || '',
    projectId: env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() || '',
    storageBucket: env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() || '',
    messagingSenderId: env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
    appId: env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() || '',
  };
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Database | null = null;
let storageInstance: FirebaseStorage | null = null;

type ReactNativePersistenceFactory = (
  storage: typeof AsyncStorage
) => FirebaseAuthModule.Persistence;

export function getFirebaseServices(): {
  app: FirebaseApp;
  auth: Auth;
  db: Database;
  storage: FirebaseStorage;
} {
  const check = evaluateFirebaseConfiguration();
  if (!check.isConfigured) {
    throw new Error(
      `Firebase configuration is incomplete. Missing environment variables: ${check.missingVars.join(', ')}`
    );
  }

  const firebaseConfig = buildFirebaseConfig();

  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }

  if (!authInstance) {
    try {
      const getReactNativePersistence = (
        FirebaseAuthModule as unknown as {
          getReactNativePersistence?: ReactNativePersistenceFactory;
        }
      ).getReactNativePersistence;

      authInstance = getReactNativePersistence
        ? initializeAuth(appInstance, {
            persistence: getReactNativePersistence(AsyncStorage),
          })
        : getAuth(appInstance);
    } catch {
      authInstance = getAuth(appInstance);
    }
  }

  if (!dbInstance) {
    dbInstance = getDatabase(appInstance, firebaseConfig.databaseURL);
  }

  if (!storageInstance) {
    storageInstance = getStorage(appInstance);
  }

  return {
    app: appInstance,
    auth: authInstance,
    db: dbInstance,
    storage: storageInstance,
  };
}

export function mapFirebaseError(error: unknown, lang: Language = 'en'): string {
  const code =
    error instanceof FirebaseError
      ? error.code
      : typeof error === 'object' && error !== null && 'code' in error && typeof (error as { code?: unknown }).code === 'string'
        ? (error as { code: string }).code
        : null;

  if (code) {
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
      case 'auth/invalid-email':
        return t(strings.firebaseErrors.invalidCredential, lang);
      case 'auth/email-already-in-use':
        return t(strings.firebaseErrors.emailInUse, lang);
      case 'auth/weak-password':
        return t(strings.firebaseErrors.weakPassword, lang);
      case 'auth/network-request-failed':
        return t(strings.firebaseErrors.networkFailed, lang);
      case 'auth/too-many-requests':
        return t(strings.firebaseErrors.tooManyRequests, lang);
      case 'auth/user-disabled':
        return t(strings.firebaseErrors.userDisabled, lang);
      case 'PERMISSION_DENIED':
      case 'permission-denied':
      case 'storage/unauthorized':
        return t(strings.firebaseErrors.permissionDenied, lang);
      default:
        break;
    }
  }

  if (error instanceof Error && error.message.includes('Firebase configuration is incomplete')) {
    return t(strings.firebaseErrors.notConfigured, lang);
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return t(strings.common.errorGeneric, lang);
}
