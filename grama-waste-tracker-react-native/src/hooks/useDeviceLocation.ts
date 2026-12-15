import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { strings, t } from '@/constants/i18n';
import { useSettingsStore } from '@/store/useSettingsStore';
import { DeviceCoordinates } from '@/types/domain';

export interface DeviceLocationResult {
  permissionStatus: Location.PermissionStatus;
  coordinates: DeviceCoordinates | null;
  loading: boolean;
  error: string | null;
  requestAndCapture: () => Promise<DeviceCoordinates | null>;
  refreshPermissionStatus: () => Promise<Location.PermissionStatus>;
  openDeviceSettings: () => Promise<void>;
}

export function useDeviceLocation(autoCapture: boolean = false): DeviceLocationResult {
  const language = useSettingsStore((s) => s.language);
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus>(
    Location.PermissionStatus.UNDETERMINED
  );
  const [coordinates, setCoordinates] = useState<DeviceCoordinates | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshPermissionStatus = useCallback(async (): Promise<Location.PermissionStatus> => {
    try {
      const current = await Location.getForegroundPermissionsAsync();
      setPermissionStatus(current.status);
      return current.status;
    } catch {
      return permissionStatus;
    }
  }, [permissionStatus]);

  const requestAndCapture = useCallback(async (): Promise<DeviceCoordinates | null> => {
    setLoading(true);
    setError(null);

    try {
      const currentPermission = await Location.getForegroundPermissionsAsync();
      let finalStatus = currentPermission.status;

      if (finalStatus !== Location.PermissionStatus.GRANTED) {
        const requested = await Location.requestForegroundPermissionsAsync();
        finalStatus = requested.status;
      }

      setPermissionStatus(finalStatus);

      if (finalStatus !== Location.PermissionStatus.GRANTED) {
        setError(t(strings.report.gpsPermissionDeniedError, language));
        return null;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const captured: DeviceCoordinates = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracyMeters: position.coords.accuracy ?? null,
        capturedAt: position.timestamp || Date.now(),
      };

      setCoordinates(captured);
      return captured;
    } catch {
      setError(t(strings.report.gpsFetchError, language));
      return null;
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    Location.getForegroundPermissionsAsync()
      .then((res) => {
        setPermissionStatus(res.status);
        if (autoCapture && res.status === Location.PermissionStatus.GRANTED) {
          void requestAndCapture();
        }
      })
      .catch(() => undefined);

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        Location.getForegroundPermissionsAsync()
          .then((res) => {
            setPermissionStatus(res.status);
            if (res.status === Location.PermissionStatus.GRANTED) {
              setError(null);
            }
          })
          .catch(() => undefined);
      }
    });

    return () => subscription.remove();
  }, [autoCapture, requestAndCapture]);

  const openDeviceSettings = useCallback(async () => {
    await Linking.openSettings();
  }, []);

  return {
    permissionStatus,
    coordinates,
    loading,
    error,
    requestAndCapture,
    refreshPermissionStatus,
    openDeviceSettings,
  };
}
