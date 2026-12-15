import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { get, ref, set } from 'firebase/database';
import { getFirebaseServices, isFirebaseConfigured, mapFirebaseError } from '@/services/firebase';
import { Language, UserProfile, UserRole } from '@/types/domain';
import { LoginFormValues, RegisterFormValues } from '@/utils/validation';

async function fetchOrCreateUserProfile(firebaseUser: User): Promise<UserProfile> {
  const { db } = getFirebaseServices();
  const profileRef = ref(db, `users/${firebaseUser.uid}`);
  const snapshot = await get(profileRef);

  if (snapshot.exists()) {
    const val = snapshot.val() as Partial<UserProfile>;
    const role: UserRole =
      val.role === 'admin' || val.role === 'worker' ? val.role : 'citizen';

    return {
      uid: firebaseUser.uid,
      displayName: val.displayName || firebaseUser.displayName || 'User',
      email: val.email || firebaseUser.email || '',
      role,
      phone: val.phone,
      createdAt: typeof val.createdAt === 'number' ? val.createdAt : Date.now(),
    };
  }

  // First-time user profile defaults strictly to citizen; worker/admin roles require administrative assignment
  const initialProfile: UserProfile = {
    uid: firebaseUser.uid,
    displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
    email: firebaseUser.email || '',
    role: 'citizen',
    createdAt: Date.now(),
  };

  await set(profileRef, initialProfile);
  return initialProfile;
}

export async function signInWithEmail(
  values: LoginFormValues,
  lang: Language = 'en'
): Promise<UserProfile> {
  try {
    const { auth } = getFirebaseServices();
    const credential = await signInWithEmailAndPassword(auth, values.email, values.password);
    return await fetchOrCreateUserProfile(credential.user);
  } catch (error) {
    throw new Error(mapFirebaseError(error, lang));
  }
}

export async function registerAccount(
  values: RegisterFormValues,
  lang: Language = 'en'
): Promise<UserProfile> {
  try {
    const { auth, db } = getFirebaseServices();
    const credential = await createUserWithEmailAndPassword(auth, values.email, values.password);
    await updateProfile(credential.user, { displayName: values.displayName });

    // Public registration is strictly restricted to Citizen accounts; enforced independently in database.rules.json
    const profile: UserProfile = {
      uid: credential.user.uid,
      displayName: values.displayName,
      email: values.email,
      role: 'citizen',
      phone: values.phone?.trim() ? values.phone.trim() : undefined,
      createdAt: Date.now(),
    };

    const payload: Record<string, unknown> = {
      uid: profile.uid,
      displayName: profile.displayName,
      email: profile.email,
      role: 'citizen',
      createdAt: profile.createdAt,
    };
    if (profile.phone) {
      payload.phone = profile.phone;
    }

    await set(ref(db, `users/${credential.user.uid}`), payload);
    return profile;
  } catch (error) {
    throw new Error(mapFirebaseError(error, lang));
  }
}

export async function requestPasswordReset(email: string, lang: Language = 'en'): Promise<void> {
  try {
    const { auth } = getFirebaseServices();
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    throw new Error(mapFirebaseError(error, lang));
  }
}

export async function reloadCurrentUserProfile(
  lang: Language = 'en'
): Promise<UserProfile | null> {
  if (!isFirebaseConfigured) return null;
  const { auth } = getFirebaseServices();
  const currentUser = auth.currentUser;
  if (!currentUser) return null;

  try {
    return await fetchOrCreateUserProfile(currentUser);
  } catch (error) {
    throw new Error(mapFirebaseError(error, lang));
  }
}

export async function logoutAccount(): Promise<void> {
  if (!isFirebaseConfigured) return;
  const { auth } = getFirebaseServices();
  await signOut(auth);
}

export function subscribeToAuth(
  onUserChanged: (profile: UserProfile | null) => void,
  onError: (message: string) => void,
  getLanguage: () => Language = () => 'en'
): () => void {
  if (!isFirebaseConfigured) {
    onUserChanged(null);
    return () => undefined;
  }

  const { auth } = getFirebaseServices();
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onUserChanged(null);
      return;
    }

    try {
      const profile = await fetchOrCreateUserProfile(firebaseUser);
      onUserChanged(profile);
    } catch (error) {
      // Never silently assign a fallback role when Firebase profile retrieval fails
      onError(mapFirebaseError(error, getLanguage()));
    }
  });
}
