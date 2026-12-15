import {
  BlackspotReport,
  BlackspotStatus,
  CollectionStatus,
  CollectionTask,
  DashboardMetrics,
  TractorLocation,
  UserProfile,
  UserRole,
} from '@/types/domain';

function isValidCoordinate(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function parseTractorSnapshot(raw: unknown): TractorLocation | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!isValidCoordinate(obj.lat, obj.lng)) return null;

  return {
    lat: obj.lat,
    lng: obj.lng as number,
    status: obj.status === 'active' ? 'active' : 'idle',
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : undefined,
  };
}

function normalizeBlackspotStatus(value: unknown): BlackspotStatus {
  if (value === 'LINKED' || value === 'RESOLVED') return value;
  return 'OPEN';
}

export function parseBlackspotsSnapshot(raw: unknown): BlackspotReport[] {
  if (!raw || typeof raw !== 'object') return [];
  const entries = Object.entries(raw as Record<string, unknown>);
  const reports: BlackspotReport[] = [];

  for (const [id, value] of entries) {
    if (!value || typeof value !== 'object') continue;
    const item = value as Record<string, unknown>;
    if (!isValidCoordinate(item.lat, item.lng)) continue;

    reports.push({
      id,
      description: typeof item.description === 'string' ? item.description : '',
      lat: item.lat,
      lng: item.lng as number,
      imageUrl: typeof item.imageUrl === 'string' && item.imageUrl.length > 0 ? item.imageUrl : undefined,
      timestamp: typeof item.timestamp === 'number' ? item.timestamp : 0,
      reportedByUid: typeof item.reportedByUid === 'string' ? item.reportedByUid : undefined,
      status: normalizeBlackspotStatus(item.status),
    });
  }

  return reports.sort((a, b) => b.timestamp - a.timestamp);
}

function normalizeCollectionStatus(value: unknown): CollectionStatus {
  if (value === 'ASSIGNED' || value === 'IN_PROGRESS' || value === 'COMPLETED') {
    return value;
  }
  return 'PENDING';
}

export function parseCollectionsSnapshot(raw: unknown): CollectionTask[] {
  if (!raw || typeof raw !== 'object') return [];
  const entries = Object.entries(raw as Record<string, unknown>);
  const tasks: CollectionTask[] = [];

  for (const [id, value] of entries) {
    if (!value || typeof value !== 'object') continue;
    const item = value as Record<string, unknown>;
    const hasCoords = isValidCoordinate(item.lat, item.lng);

    tasks.push({
      id,
      title: typeof item.title === 'string' ? item.title : 'Waste Collection Task',
      wardOrArea: typeof item.wardOrArea === 'string' ? item.wardOrArea : '',
      description: typeof item.description === 'string' ? item.description : '',
      status: normalizeCollectionStatus(item.status),
      lat: hasCoords ? (item.lat as number) : undefined,
      lng: hasCoords ? (item.lng as number) : undefined,
      assignedWorkerUid:
        typeof item.assignedWorkerUid === 'string' ? item.assignedWorkerUid : undefined,
      assignedWorkerName:
        typeof item.assignedWorkerName === 'string' ? item.assignedWorkerName : undefined,
      sourceBlackspotId:
        typeof item.sourceBlackspotId === 'string' ? item.sourceBlackspotId : undefined,
      sourceImageUrl:
        typeof item.sourceImageUrl === 'string' && item.sourceImageUrl.length > 0
          ? item.sourceImageUrl
          : undefined,
      createdByUid: typeof item.createdByUid === 'string' ? item.createdByUid : '',
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : 0,
      updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : 0,
    });
  }

  return tasks.sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
}

function normalizeUserRole(value: unknown): UserRole {
  if (value === 'admin' || value === 'worker') return value;
  return 'citizen';
}

export function parseUsersSnapshot(raw: unknown): UserProfile[] {
  if (!raw || typeof raw !== 'object') return [];
  const entries = Object.entries(raw as Record<string, unknown>);
  const users: UserProfile[] = [];

  for (const [uid, value] of entries) {
    if (!value || typeof value !== 'object') continue;
    const item = value as Record<string, unknown>;
    users.push({
      uid,
      displayName: typeof item.displayName === 'string' ? item.displayName : 'User',
      email: typeof item.email === 'string' ? item.email : '',
      role: normalizeUserRole(item.role),
      phone: typeof item.phone === 'string' && item.phone.length > 0 ? item.phone : undefined,
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : 0,
    });
  }

  return users;
}

export function computeDashboardMetrics(
  tasks: CollectionTask[],
  blackspots: BlackspotReport[],
  workers: UserProfile[],
  nowMs: number = Date.now()
): DashboardMetrics {
  const startOfDay = new Date(nowMs);
  startOfDay.setHours(0, 0, 0, 0);
  const startOfDayMs = startOfDay.getTime();

  let pendingCount = 0;
  let assignedCount = 0;
  let inProgressCount = 0;
  let completedCount = 0;
  let todayTotalCount = 0;
  let todayCompletedCount = 0;

  for (const task of tasks) {
    if (task.status === 'PENDING') pendingCount += 1;
    else if (task.status === 'ASSIGNED') assignedCount += 1;
    else if (task.status === 'IN_PROGRESS') inProgressCount += 1;
    else if (task.status === 'COMPLETED') completedCount += 1;

    const activityTime = task.updatedAt || task.createdAt;
    if (task.createdAt >= startOfDayMs || activityTime >= startOfDayMs) {
      todayTotalCount += 1;
      if (task.status === 'COMPLETED') {
        todayCompletedCount += 1;
      }
    }
  }

  const openBlackspotsCount = blackspots.filter((spot) => spot.status === 'OPEN').length;
  const todayProgressPercent =
    todayTotalCount > 0 ? Math.round((todayCompletedCount / todayTotalCount) * 100) : 0;

  return {
    totalWorkers: workers.filter((user) => user.role === 'worker').length,
    totalTasks: tasks.length,
    pendingCount,
    assignedCount,
    inProgressCount,
    completedCount,
    openBlackspotsCount,
    todayCompletedCount,
    todayTotalCount,
    todayProgressPercent,
  };
}

export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export function formatRelativeTime(timestamp: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
