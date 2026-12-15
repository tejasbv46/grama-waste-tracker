import { useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured } from '@/services/firebase';
import {
  subscribeToBlackspots,
  subscribeToCollections,
  subscribeToTractor,
  subscribeToWorkers,
} from '@/services/wasteService';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import {
  BlackspotReport,
  CollectionTask,
  DashboardMetrics,
  TractorLocation,
  UserProfile,
} from '@/types/domain';
import { computeDashboardMetrics } from '@/utils/mappers';

export interface RealtimeWasteState {
  tractor: TractorLocation | null;
  blackspots: BlackspotReport[];
  collections: CollectionTask[];
  workers: UserProfile[];
  metrics: DashboardMetrics;
  loading: boolean;
  error: string | null;
}

export function useRealtimeWasteData(): RealtimeWasteState {
  const user = useAuthStore((state) => state.user);
  const language = useSettingsStore((state) => state.language);
  const [tractor, setTractor] = useState<TractorLocation | null>(null);
  const [blackspots, setBlackspots] = useState<BlackspotReport[]>([]);
  const [collections, setCollections] = useState<CollectionTask[]>([]);
  const [workers, setWorkers] = useState<UserProfile[]>([]);
  const [loadedFlags, setLoadedFlags] = useState({
    tractor: false,
    blackspots: false,
    collections: false,
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !user) {
      setTractor(null);
      setBlackspots([]);
      setCollections([]);
      setWorkers([]);
      setLoadedFlags({ tractor: true, blackspots: true, collections: true });
      return;
    }

    setError(null);
    const unsubTractor = subscribeToTractor(
      (data) => {
        setTractor(data);
        setLoadedFlags((prev) => ({ ...prev, tractor: true }));
      },
      (msg) => setError(msg),
      language
    );

    const unsubBlackspots = subscribeToBlackspots(
      (data) => {
        setBlackspots(data);
        setLoadedFlags((prev) => ({ ...prev, blackspots: true }));
      },
      (msg) => setError(msg),
      language
    );

    const unsubCollections = subscribeToCollections(
      (data) => {
        setCollections(data);
        setLoadedFlags((prev) => ({ ...prev, collections: true }));
      },
      (msg) => setError(msg),
      language
    );

    // Only Admins have permission to read the /users directory (enforced in database.rules.json)
    const unsubWorkers =
      user.role === 'admin'
        ? subscribeToWorkers(
            (data) => setWorkers(data),
            () => setWorkers([]),
            language
          )
        : () => {
            setWorkers([]);
          };

    return () => {
      unsubTractor();
      unsubBlackspots();
      unsubCollections();
      unsubWorkers();
    };
  }, [user, language]);

  const metrics = useMemo(
    () => computeDashboardMetrics(collections, blackspots, workers),
    [collections, blackspots, workers]
  );

  const loading = !(loadedFlags.tractor && loadedFlags.blackspots && loadedFlags.collections);

  return {
    tractor,
    blackspots,
    collections,
    workers,
    metrics,
    loading,
    error,
  };
}
