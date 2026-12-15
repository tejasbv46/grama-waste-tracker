import { strings, t } from '@/constants/i18n';
import {
  evaluateFirebaseConfiguration,
  mapFirebaseError,
  REQUIRED_FIREBASE_ENV_VARS,
} from '@/services/firebase';
import {
  computeDashboardMetrics,
  formatCoordinates,
  parseBlackspotsSnapshot,
  parseCollectionsSnapshot,
  parseTractorSnapshot,
  parseUsersSnapshot,
} from '@/utils/mappers';

describe('Realtime Database snapshot mappers', () => {
  it('parses valid tractor coordinates and rejects invalid snapshots', () => {
    expect(parseTractorSnapshot({ lat: 12.9716, lng: 77.5946, status: 'active' })).toEqual({
      lat: 12.9716,
      lng: 77.5946,
      status: 'active',
      updatedAt: undefined,
    });

    expect(parseTractorSnapshot({ lat: 999, lng: 77.5, status: 'active' })).toBeNull();
    expect(parseTractorSnapshot(null)).toBeNull();
  });

  it('parses legacy Kotlin blackspots without status and filters invalid coordinates', () => {
    const parsed = parseBlackspotsSnapshot({
      older: {
        description: 'Near temple cross',
        lat: 12.97,
        lng: 77.59,
        timestamp: 1000,
      },
      newer: {
        description: 'Market road pile',
        lat: 12.98,
        lng: 77.6,
        imageUrl: 'https://example.com/photo.jpg',
        timestamp: 2000,
        status: 'LINKED',
      },
      corrupt: {
        description: 'Bad coords',
        lat: 'not-a-number',
        lng: 77.6,
        timestamp: 3000,
      },
    });

    expect(parsed).toHaveLength(2);
    expect(parsed[0].id).toBe('newer');
    expect(parsed[0].status).toBe('LINKED');
    expect(parsed[1].id).toBe('older');
    expect(parsed[1].status).toBe('OPEN');
  });

  it('parses collections including sourceImageUrl and sorts by most recent activity', () => {
    const tasks = parseCollectionsSnapshot({
      t1: {
        title: 'Ward 1 Pickup',
        wardOrArea: 'Ward 1',
        description: 'Morning route',
        status: 'PENDING',
        createdByUid: 'admin-1',
        createdAt: 100,
        updatedAt: 100,
      },
      t2: {
        title: 'Ward 3 Cleanup',
        wardOrArea: 'Ward 3',
        description: 'Blackspot cleanup',
        status: 'IN_PROGRESS',
        lat: 12.95,
        lng: 77.58,
        assignedWorkerUid: 'w-1',
        assignedWorkerName: 'Suresh',
        sourceBlackspotId: 'bs-9',
        sourceImageUrl: 'https://example.com/blackspot.jpg',
        createdByUid: 'admin-1',
        createdAt: 50,
        updatedAt: 500,
      },
    });

    expect(tasks.map((task) => task.id)).toEqual(['t2', 't1']);
    expect(tasks[0].assignedWorkerName).toBe('Suresh');
    expect(tasks[0].sourceImageUrl).toBe('https://example.com/blackspot.jpg');
    expect(tasks[1].lat).toBeUndefined();
  });

  it('normalizes user profiles and falls back unknown roles to citizen', () => {
    const users = parseUsersSnapshot({
      u1: { displayName: 'Asha', email: 'asha@grama.in', role: 'worker', createdAt: 10 },
      u2: { displayName: 'Kiran', email: 'kiran@grama.in', role: 'unknown', createdAt: 20 },
    });

    expect(users).toHaveLength(2);
    expect(users[0].role).toBe('worker');
    expect(users[1].role).toBe('citizen');
  });
});

describe('Firebase configuration guard & localized error mapping', () => {
  it('requires all seven EXPO_PUBLIC_FIREBASE_* variables', () => {
    const missingAll = evaluateFirebaseConfiguration({});
    expect(missingAll.isConfigured).toBe(false);
    expect(missingAll.missingVars).toEqual([...REQUIRED_FIREBASE_ENV_VARS]);

    const missingBucket = evaluateFirebaseConfiguration({
      EXPO_PUBLIC_FIREBASE_API_KEY: 'key',
      EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: 'app.firebaseapp.com',
      EXPO_PUBLIC_FIREBASE_DATABASE_URL: 'https://app-default-rtdb.firebaseio.com',
      EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'app',
      EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: '',
      EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '12345',
      EXPO_PUBLIC_FIREBASE_APP_ID: '1:12345:web:abc',
    });
    expect(missingBucket.isConfigured).toBe(false);
    expect(missingBucket.missingVars).toEqual(['EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET']);

    const complete = evaluateFirebaseConfiguration({
      EXPO_PUBLIC_FIREBASE_API_KEY: 'key',
      EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: 'app.firebaseapp.com',
      EXPO_PUBLIC_FIREBASE_DATABASE_URL: 'https://app-default-rtdb.firebaseio.com',
      EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'app',
      EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: 'app.appspot.com',
      EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '12345',
      EXPO_PUBLIC_FIREBASE_APP_ID: '1:12345:web:abc',
    });
    expect(complete.isConfigured).toBe(true);
    expect(complete.missingVars).toEqual([]);
  });

  it('maps Firebase auth and permission errors into English and Kannada', () => {
    expect(mapFirebaseError({ code: 'auth/invalid-credential' }, 'en')).toContain('Invalid email');
    expect(mapFirebaseError({ code: 'auth/invalid-credential' }, 'kn')).toContain('ಇಮೇಲ್');
    expect(mapFirebaseError({ code: 'PERMISSION_DENIED' }, 'kn')).toContain('ಅನುಮತಿ');
  });
});

describe('dashboard metrics and helpers', () => {
  it('returns zeroed metrics with no fabricated numbers when backend is empty', () => {
    expect(computeDashboardMetrics([], [], [], Date.UTC(2026, 0, 10, 12, 0, 0))).toEqual({
      totalWorkers: 0,
      totalTasks: 0,
      pendingCount: 0,
      assignedCount: 0,
      inProgressCount: 0,
      completedCount: 0,
      openBlackspotsCount: 0,
      todayCompletedCount: 0,
      todayTotalCount: 0,
      todayProgressPercent: 0,
    });
  });

  it('computes real counts and today progress percentage from backend records', () => {
    const now = new Date(2026, 5, 15, 14, 0, 0).getTime();
    const earlierToday = new Date(2026, 5, 15, 9, 0, 0).getTime();
    const yesterday = new Date(2026, 5, 14, 16, 0, 0).getTime();

    const tasks = parseCollectionsSnapshot({
      a: {
        title: 'Task A',
        wardOrArea: 'Ward 1',
        description: 'Done today',
        status: 'COMPLETED',
        createdByUid: 'u1',
        createdAt: earlierToday,
        updatedAt: earlierToday,
      },
      b: {
        title: 'Task B',
        wardOrArea: 'Ward 2',
        description: 'Active today',
        status: 'IN_PROGRESS',
        createdByUid: 'u1',
        createdAt: earlierToday,
        updatedAt: earlierToday,
      },
      c: {
        title: 'Task C',
        wardOrArea: 'Ward 3',
        description: 'Yesterday pending',
        status: 'PENDING',
        createdByUid: 'u1',
        createdAt: yesterday,
        updatedAt: yesterday,
      },
    });

    const blackspots = parseBlackspotsSnapshot({
      bs1: { description: 'Open pile', lat: 12.9, lng: 77.5, timestamp: earlierToday },
      bs2: { description: 'Linked pile', lat: 12.91, lng: 77.51, timestamp: earlierToday, status: 'LINKED' },
    });

    const users = parseUsersSnapshot({
      w1: { displayName: 'Worker One', email: 'w1@grama.in', role: 'worker', createdAt: 1 },
      c1: { displayName: 'Citizen One', email: 'c1@grama.in', role: 'citizen', createdAt: 2 },
    });

    const metrics = computeDashboardMetrics(tasks, blackspots, users, now);
    expect(metrics.totalWorkers).toBe(1);
    expect(metrics.totalTasks).toBe(3);
    expect(metrics.completedCount).toBe(1);
    expect(metrics.inProgressCount).toBe(1);
    expect(metrics.pendingCount).toBe(1);
    expect(metrics.openBlackspotsCount).toBe(1);
    expect(metrics.todayTotalCount).toBe(2);
    expect(metrics.todayCompletedCount).toBe(1);
    expect(metrics.todayProgressPercent).toBe(50);
  });

  it('formats coordinates and bilingual English/Kannada strings', () => {
    expect(formatCoordinates(12.9716123, 77.5946789)).toBe('12.97161, 77.59468');
    expect(t(strings.appName, 'en')).toBe('Grama Waste Tracker');
    expect(t(strings.appName, 'kn')).toBe('ಗ್ರಾಮ ತ್ಯಾಜ್ಯ ಟ್ರ್ಯಾಕರ್');
    expect(t(strings.headers.taskDetails, 'kn')).toBe('ಕಾರ್ಯದ ವಿವರಗಳು');
    expect(t(strings.dashboard.realtimeSync, 'kn')).toBe('ನೇರ ಡೇಟಾ ಸಿಂಕ್');
  });
});
