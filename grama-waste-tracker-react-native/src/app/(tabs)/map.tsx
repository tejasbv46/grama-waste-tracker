import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { ActionButton, InfoBanner, StatusIndicator, SurfaceCard } from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { radius, spacing } from '@/constants/theme';
import {
  MapTileLoadState,
  OpenFreeMapCanvas,
  SelectedMapEntity,
} from '@/features/maps/OpenFreeMapCanvas';
import { useDeviceLocation } from '@/hooks/useDeviceLocation';
import { useRealtimeWasteData } from '@/hooks/useRealtimeWasteData';
import { useTheme } from '@/hooks/useTheme';
import { useSettingsStore } from '@/store/useSettingsStore';
import { formatCoordinates, formatRelativeTime } from '@/utils/mappers';

export default function LiveMapScreen() {
  const theme = useTheme();
  const router = useRouter();
  const language = useSettingsStore((s) => s.language);
  const { tractor, blackspots, collections } = useRealtimeWasteData();
  const {
    permissionStatus,
    coordinates,
    loading: gpsLoading,
    requestAndCapture,
    openDeviceSettings,
  } = useDeviceLocation(true);

  const [manualCenter, setManualCenter] = useState<[number, number] | null>(null);
  const [selected, setSelected] = useState<SelectedMapEntity | null>(null);
  const [tileState, setTileState] = useState<MapTileLoadState>('loading');
  const [mapRetryKey, setMapRetryKey] = useState(0);

  const activeCenter = useMemo<[number, number] | null>(() => {
    if (manualCenter) return manualCenter;
    if (tractor) return [tractor.lng, tractor.lat];
    if (coordinates) return [coordinates.lng, coordinates.lat];
    return null;
  }, [manualCenter, tractor, coordinates]);

  const handleCenterOnUser = async () => {
    const pos = await requestAndCapture();
    if (pos) {
      setManualCenter([pos.lng, pos.lat]);
    }
  };

  const handleCenterOnTractor = () => {
    if (tractor) {
      setManualCenter([tractor.lng, tractor.lat]);
      setSelected({ type: 'tractor', data: tractor });
    }
  };

  const handleRetryTiles = () => {
    setTileState('loading');
    setMapRetryKey((prev) => prev + 1);
  };

  const hasMarkers = Boolean(
    tractor ||
      blackspots.length > 0 ||
      collections.some((task) => typeof task.lat === 'number' && typeof task.lng === 'number')
  );

  const selectedTaskPhoto =
    selected?.type === 'task'
      ? selected.data.sourceImageUrl ||
        blackspots.find((spot) => spot.id === selected.data.sourceBlackspotId)?.imageUrl
      : undefined;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.canvas }]}>
      <OpenFreeMapCanvas
        key={mapRetryKey}
        centerCoordinate={activeCenter}
        showUserLocation={permissionStatus === Location.PermissionStatus.GRANTED}
        tractor={tractor}
        blackspots={blackspots}
        tasks={collections}
        onSelectEntity={setSelected}
        onTileLoadStateChange={setTileState}
      />

      <View style={styles.topOverlay} pointerEvents="box-none">
        <SurfaceCard style={styles.statusBanner}>
          <View style={styles.statusHeader}>
            <View
              style={[
                styles.liveDot,
                {
                  backgroundColor:
                    tractor?.status === 'active' ? theme.colors.success : theme.colors.textMuted,
                },
              ]}
            />
            <Text style={[styles.statusTitle, { color: theme.colors.textPrimary }]}>
              {t(strings.map.tractorTitle, language)}
            </Text>
          </View>
          <Text style={[styles.statusMeta, { color: theme.colors.textSecondary }]}>
            {tractor
              ? `${tractor.status === 'active' ? t(strings.dashboard.tractorStatusActive, language) : t(strings.dashboard.tractorStatusIdle, language)} · ${formatCoordinates(tractor.lat, tractor.lng)}`
              : t(strings.dashboard.tractorStatusIdle, language)}
          </Text>
          {!hasMarkers ? (
            <Text style={[styles.hintText, { color: theme.colors.textMuted }]}>
              {t(strings.map.noMarkersHint, language)}
            </Text>
          ) : null}
        </SurfaceCard>

        {tileState === 'loading' ? (
          <View
            style={[
              styles.tileLoadingBadge,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            ]}
          >
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={[styles.tileLoadingText, { color: theme.colors.textSecondary }]}>
              {t(strings.map.loadingTiles, language)}
            </Text>
          </View>
        ) : null}

        {tileState === 'error' ? (
          <View style={{ gap: 8 }}>
            <InfoBanner
              title={t(strings.map.tileLoadErrorTitle, language)}
              message={t(strings.map.tileLoadErrorBody, language)}
              tone="danger"
            />
            <ActionButton
              label={t(strings.common.retry, language)}
              variant="secondary"
              icon="refresh-outline"
              onPress={handleRetryTiles}
            />
          </View>
        ) : null}

        {permissionStatus === Location.PermissionStatus.DENIED ? (
          <View style={{ gap: 8 }}>
            <InfoBanner
              title={t(strings.profile.locationPermission, language)}
              message={t(strings.map.locationDenied, language)}
              tone="warning"
            />
            <ActionButton
              label={t(strings.profile.openSettings, language)}
              variant="secondary"
              icon="settings-outline"
              onPress={openDeviceSettings}
            />
          </View>
        ) : null}
      </View>

      <View style={styles.fabColumn}>
        <Pressable
          onPress={handleCenterOnUser}
          disabled={gpsLoading}
          style={[
            styles.fab,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
          accessibilityLabel={t(strings.map.centerOnMe, language)}
        >
          <Ionicons name="locate-outline" size={20} color={theme.colors.primary} />
        </Pressable>

        {tractor ? (
          <Pressable
            onPress={handleCenterOnTractor}
            style={[
              styles.fab,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            ]}
            accessibilityLabel={t(strings.map.centerOnTractor, language)}
          >
            <Ionicons name="bus-outline" size={20} color={theme.colors.success} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.bottomOverlay} pointerEvents="box-none">
        {selected ? (
          <SurfaceCard style={styles.detailCard}>
            <View style={styles.detailHeader}>
              <Text style={[styles.detailTitle, { color: theme.colors.textPrimary }]}>
                {selected.type === 'tractor'
                  ? t(strings.map.tractorSubtitle, language)
                  : selected.type === 'blackspot'
                    ? t(strings.map.blackspotLabel, language)
                    : selected.data.title}
              </Text>
              <Pressable onPress={() => setSelected(null)} hitSlop={10}>
                <Ionicons name="close" size={20} color={theme.colors.textMuted} />
              </Pressable>
            </View>

            {selected.type === 'tractor' ? (
              <Text style={[styles.detailBody, { color: theme.colors.textSecondary }]}>
                {`${selected.data.status.toUpperCase()} · ${formatCoordinates(selected.data.lat, selected.data.lng)}`}
              </Text>
            ) : null}

            {selected.type === 'blackspot' ? (
              <>
                {selected.data.imageUrl ? (
                  <Image
                    source={{ uri: selected.data.imageUrl }}
                    style={styles.detailPhoto}
                    resizeMode="cover"
                  />
                ) : null}
                <Text style={[styles.detailBody, { color: theme.colors.textPrimary }]}>
                  {selected.data.description}
                </Text>
                <Text style={[styles.detailMeta, { color: theme.colors.textSecondary }]}>
                  {`${selected.data.status} · ${formatCoordinates(selected.data.lat, selected.data.lng)} · ${formatRelativeTime(selected.data.timestamp)}`}
                </Text>
              </>
            ) : null}

            {selected.type === 'task' ? (
              <>
                <StatusIndicator
                  status={selected.data.status}
                  label={t(strings.statuses[selected.data.status], language)}
                />
                {selectedTaskPhoto ? (
                  <Image
                    source={{ uri: selectedTaskPhoto }}
                    style={styles.detailPhoto}
                    resizeMode="cover"
                  />
                ) : null}
                <Text style={[styles.detailBody, { color: theme.colors.textSecondary }]}>
                  {selected.data.description}
                </Text>
                <ActionButton
                  label={t(strings.collections.updateStatus, language)}
                  variant="secondary"
                  onPress={() => router.push(`/collection/${selected.data.id}`)}
                />
              </>
            ) : null}
          </SurfaceCard>
        ) : null}

        <View
          style={[
            styles.legendBar,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <LegendItem color={theme.colors.success} label={t(strings.map.legendTractor, language)} />
          <LegendItem color={theme.colors.danger} label={t(strings.map.legendBlackspot, language)} />
          <LegendItem color={theme.colors.info} label={t(strings.map.legendTask, language)} />
        </View>

        <View
          style={[
            styles.attributionBox,
            { backgroundColor: theme.isDark ? 'rgba(14,23,19,0.86)' : 'rgba(255,255,255,0.9)' },
          ]}
        >
          <Text style={[styles.attributionText, { color: theme.colors.textSecondary }]}>
            {t(strings.map.attribution, language)}
          </Text>
        </View>
      </View>
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={[styles.legendLabel, { color: theme.colors.textPrimary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topOverlay: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    gap: spacing.sm,
  },
  statusBanner: {
    padding: spacing.md,
    gap: 4,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusMeta: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  hintText: {
    fontSize: 12,
    marginTop: 2,
  },
  tileLoadingBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  tileLoadingText: {
    fontSize: 12,
    fontWeight: '600',
  },
  fabColumn: {
    position: 'absolute',
    right: spacing.md,
    bottom: 165,
    gap: spacing.sm,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  bottomOverlay: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    gap: spacing.sm,
  },
  detailCard: {
    gap: spacing.sm,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  detailPhoto: {
    width: '100%',
    height: 140,
    borderRadius: radius.md,
  },
  detailBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  detailMeta: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  legendBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  attributionBox: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  attributionText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
