export type UserRole = 'citizen' | 'worker' | 'admin';

export type Language = 'en' | 'kn';

export type ThemePreference = 'system' | 'light' | 'dark';

export type CollectionStatus = 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';

export type BlackspotStatus = 'OPEN' | 'LINKED' | 'RESOLVED';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  phone?: string;
  createdAt: number;
}

export interface TractorLocation {
  lat: number;
  lng: number;
  status: 'active' | 'idle';
  updatedAt?: number;
}

export interface BlackspotReport {
  id: string;
  description: string;
  lat: number;
  lng: number;
  imageUrl?: string;
  timestamp: number;
  reportedByUid?: string;
  status: BlackspotStatus;
}

export interface CollectionTask {
  id: string;
  title: string;
  wardOrArea: string;
  description: string;
  status: CollectionStatus;
  lat?: number;
  lng?: number;
  assignedWorkerUid?: string;
  assignedWorkerName?: string;
  sourceBlackspotId?: string;
  sourceImageUrl?: string;
  createdByUid: string;
  createdAt: number;
  updatedAt: number;
}

export interface DashboardMetrics {
  totalWorkers: number;
  totalTasks: number;
  pendingCount: number;
  assignedCount: number;
  inProgressCount: number;
  completedCount: number;
  openBlackspotsCount: number;
  todayCompletedCount: number;
  todayTotalCount: number;
  todayProgressPercent: number;
}

export interface DeviceCoordinates {
  lat: number;
  lng: number;
  accuracyMeters: number | null;
  capturedAt: number;
}
