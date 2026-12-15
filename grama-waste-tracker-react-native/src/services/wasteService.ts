import { off, onValue, push, ref, set, update } from 'firebase/database';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { getFirebaseServices, isFirebaseConfigured, mapFirebaseError } from '@/services/firebase';
import {
  BlackspotReport,
  CollectionStatus,
  CollectionTask,
  Language,
  TractorLocation,
  UserProfile,
} from '@/types/domain';
import {
  parseBlackspotsSnapshot,
  parseCollectionsSnapshot,
  parseTractorSnapshot,
  parseUsersSnapshot,
} from '@/utils/mappers';

export function subscribeToTractor(
  onData: (tractor: TractorLocation | null) => void,
  onError: (message: string) => void,
  lang: Language = 'en'
): () => void {
  if (!isFirebaseConfigured) {
    onData(null);
    return () => undefined;
  }

  const { db } = getFirebaseServices();
  const tractorRef = ref(db, 'tractor');
  const listener = onValue(
    tractorRef,
    (snapshot) => onData(parseTractorSnapshot(snapshot.val())),
    (error) => onError(mapFirebaseError(error, lang))
  );

  return () => off(tractorRef, 'value', listener);
}

export function subscribeToBlackspots(
  onData: (reports: BlackspotReport[]) => void,
  onError: (message: string) => void,
  lang: Language = 'en'
): () => void {
  if (!isFirebaseConfigured) {
    onData([]);
    return () => undefined;
  }

  const { db } = getFirebaseServices();
  const blackspotsRef = ref(db, 'blackspots');
  const listener = onValue(
    blackspotsRef,
    (snapshot) => onData(parseBlackspotsSnapshot(snapshot.val())),
    (error) => onError(mapFirebaseError(error, lang))
  );

  return () => off(blackspotsRef, 'value', listener);
}

export function subscribeToCollections(
  onData: (tasks: CollectionTask[]) => void,
  onError: (message: string) => void,
  lang: Language = 'en'
): () => void {
  if (!isFirebaseConfigured) {
    onData([]);
    return () => undefined;
  }

  const { db } = getFirebaseServices();
  const collectionsRef = ref(db, 'collections');
  const listener = onValue(
    collectionsRef,
    (snapshot) => onData(parseCollectionsSnapshot(snapshot.val())),
    (error) => onError(mapFirebaseError(error, lang))
  );

  return () => off(collectionsRef, 'value', listener);
}

export function subscribeToWorkers(
  onData: (workers: UserProfile[]) => void,
  onError: (message: string) => void,
  lang: Language = 'en'
): () => void {
  if (!isFirebaseConfigured) {
    onData([]);
    return () => undefined;
  }

  const { db } = getFirebaseServices();
  const usersRef = ref(db, 'users');
  const listener = onValue(
    usersRef,
    (snapshot) => {
      const allUsers = parseUsersSnapshot(snapshot.val());
      onData(allUsers.filter((u) => u.role === 'worker'));
    },
    (error) => onError(mapFirebaseError(error, lang))
  );

  return () => off(usersRef, 'value', listener);
}

async function uploadBlackspotImage(
  reportId: string,
  localUri: string,
  uploadedByUid: string
): Promise<string> {
  const { storage } = getFirebaseServices();
  const response = await fetch(localUri);
  const blob = await response.blob();
  const imageRef = storageRef(storage, `blackspots/${reportId}.jpg`);
  await uploadBytes(imageRef, blob, {
    contentType: 'image/jpeg',
    customMetadata: {
      uploadedByUid,
    },
  });
  return await getDownloadURL(imageRef);
}

export interface SubmitBlackspotInput {
  description: string;
  lat: number;
  lng: number;
  photoUri?: string;
  reportedByUid: string;
}

export async function submitBlackspotReport(
  input: SubmitBlackspotInput,
  lang: Language = 'en'
): Promise<string> {
  try {
    const { db } = getFirebaseServices();
    const listRef = ref(db, 'blackspots');
    const newRef = push(listRef);
    const reportId = newRef.key;
    if (!reportId) {
      throw new Error('Could not allocate report key.');
    }

    let imageUrl: string | undefined;
    if (input.photoUri) {
      imageUrl = await uploadBlackspotImage(reportId, input.photoUri, input.reportedByUid);
    }

    const payload: Record<string, unknown> = {
      description: input.description,
      lat: input.lat,
      lng: input.lng,
      timestamp: Date.now(),
      reportedByUid: input.reportedByUid,
      status: 'OPEN',
    };
    if (imageUrl) {
      payload.imageUrl = imageUrl;
    }

    await set(newRef, payload);
    return reportId;
  } catch (error) {
    throw new Error(mapFirebaseError(error, lang));
  }
}

export interface CreateCollectionInput {
  title: string;
  wardOrArea: string;
  description: string;
  lat?: number;
  lng?: number;
  sourceBlackspotId?: string;
  sourceImageUrl?: string;
  createdByUid: string;
}

export async function createCollectionTask(
  input: CreateCollectionInput,
  lang: Language = 'en'
): Promise<string> {
  try {
    const { db } = getFirebaseServices();
    const listRef = ref(db, 'collections');
    const newRef = push(listRef);
    const taskId = newRef.key;
    if (!taskId) {
      throw new Error('Could not allocate task key.');
    }

    const now = Date.now();
    const payload: Record<string, unknown> = {
      title: input.title,
      wardOrArea: input.wardOrArea,
      description: input.description,
      status: 'PENDING',
      createdByUid: input.createdByUid,
      createdAt: now,
      updatedAt: now,
    };

    if (typeof input.lat === 'number' && typeof input.lng === 'number') {
      payload.lat = input.lat;
      payload.lng = input.lng;
    }
    if (input.sourceBlackspotId) {
      payload.sourceBlackspotId = input.sourceBlackspotId;
    }
    if (input.sourceImageUrl) {
      payload.sourceImageUrl = input.sourceImageUrl;
    }

    await set(newRef, payload);

    if (input.sourceBlackspotId) {
      await update(ref(db, `blackspots/${input.sourceBlackspotId}`), {
        status: 'LINKED',
      });
    }

    return taskId;
  } catch (error) {
    throw new Error(mapFirebaseError(error, lang));
  }
}

export async function convertBlackspotToTask(
  report: BlackspotReport,
  createdByUid: string,
  lang: Language = 'en'
): Promise<string> {
  const shortTitle =
    report.description.length > 48
      ? `Cleanup: ${report.description.slice(0, 48)}...`
      : `Cleanup: ${report.description || 'Reported Blackspot'}`;

  return createCollectionTask(
    {
      title: shortTitle,
      wardOrArea: `GPS ${report.lat.toFixed(4)}, ${report.lng.toFixed(4)}`,
      description: report.description || 'Citizen-reported waste blackspot requiring cleanup.',
      lat: report.lat,
      lng: report.lng,
      sourceBlackspotId: report.id,
      sourceImageUrl: report.imageUrl,
      createdByUid,
    },
    lang
  );
}

export async function updateCollectionStatus(
  task: CollectionTask,
  nextStatus: CollectionStatus,
  lang: Language = 'en'
): Promise<void> {
  try {
    const { db } = getFirebaseServices();
    await update(ref(db, `collections/${task.id}`), {
      status: nextStatus,
      updatedAt: Date.now(),
    });

    if (nextStatus === 'COMPLETED' && task.sourceBlackspotId) {
      await update(ref(db, `blackspots/${task.sourceBlackspotId}`), {
        status: 'RESOLVED',
      });
    }
  } catch (error) {
    throw new Error(mapFirebaseError(error, lang));
  }
}

export async function assignWorkerToCollection(
  task: CollectionTask,
  worker: UserProfile,
  lang: Language = 'en'
): Promise<void> {
  try {
    const { db } = getFirebaseServices();
    const nextStatus: CollectionStatus = task.status === 'PENDING' ? 'ASSIGNED' : task.status;
    await update(ref(db, `collections/${task.id}`), {
      assignedWorkerUid: worker.uid,
      assignedWorkerName: worker.displayName,
      status: nextStatus,
      updatedAt: Date.now(),
    });
  } catch (error) {
    throw new Error(mapFirebaseError(error, lang));
  }
}
