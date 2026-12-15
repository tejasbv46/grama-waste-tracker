import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ActionButton,
  EmptyState,
  InfoBanner,
  StatusIndicator,
  SurfaceCard,
} from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { radius, spacing } from '@/constants/theme';
import { useRealtimeWasteData } from '@/hooks/useRealtimeWasteData';
import { useTheme } from '@/hooks/useTheme';
import { assignWorkerToCollection, updateCollectionStatus } from '@/services/wasteService';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { CollectionStatus, UserProfile } from '@/types/domain';
import { formatCoordinates, formatRelativeTime } from '@/utils/mappers';
import { getAllowedNextStatusesForUser } from '@/utils/validation';

export default function CollectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);
  const language = useSettingsStore((s) => s.language);
  const { collections, blackspots, workers, loading } = useRealtimeWasteData();
  const [actionError, setActionError] = useState<string | null>(null);

  const task = useMemo(() => collections.find((item) => item.id === id), [collections, id]);

  const linkedBlackspotPhoto = useMemo(() => {
    if (!task) return undefined;
    if (task.sourceImageUrl) return task.sourceImageUrl;
    if (!task.sourceBlackspotId) return undefined;
    return blackspots.find((spot) => spot.id === task.sourceBlackspotId)?.imageUrl;
  }, [task, blackspots]);

  const statusMutation = useMutation({
    mutationFn: async (nextStatus: CollectionStatus) => {
      if (!task) throw new Error(t(strings.collections.notFound, language));
      await updateCollectionStatus(task, nextStatus, language);
    },
    onSuccess: () => setActionError(null),
    onError: (err) =>
      setActionError(err instanceof Error ? err.message : t(strings.common.errorGeneric, language)),
  });

  const assignMutation = useMutation({
    mutationFn: async (worker: UserProfile) => {
      if (!task) throw new Error(t(strings.collections.notFound, language));
      await assignWorkerToCollection(task, worker, language);
    },
    onSuccess: () => setActionError(null),
    onError: (err) =>
      setActionError(err instanceof Error ? err.message : t(strings.common.errorGeneric, language)),
  });

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.canvas }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.canvas }]}>
        <EmptyState
          icon="document-text-outline"
          title={t(strings.collections.notFound, language)}
          body={t(strings.collections.emptyBody, language)}
        />
      </View>
    );
  }

  const allowedStatuses = getAllowedNextStatusesForUser(task, user);
  const isUnassignedWorker =
    user?.role === 'worker' && task.assignedWorkerUid !== user.uid && task.status !== 'COMPLETED';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.canvas }}
      contentContainerStyle={styles.content}
    >
      {actionError ? (
        <InfoBanner
          title={t(strings.collections.updateStatus, language)}
          message={actionError}
          tone="danger"
        />
      ) : null}

      <SurfaceCard style={styles.card}>
        <StatusIndicator status={task.status} label={t(strings.statuses[task.status], language)} />
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{task.title}</Text>
        <Text style={[styles.body, { color: theme.colors.textSecondary }]}>{task.description}</Text>

        {linkedBlackspotPhoto ? (
          <View style={styles.photoSection}>
            <Text style={[styles.metaLabel, { color: theme.colors.textMuted }]}>
              {t(strings.collections.evidencePhotoLabel, language)}
            </Text>
            <Image
              source={{ uri: linkedBlackspotPhoto }}
              style={styles.evidencePhoto}
              resizeMode="cover"
            />
          </View>
        ) : null}

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
        <MetaRow label={t(strings.collections.wardOrArea, language)} value={task.wardOrArea || '—'} />
        <MetaRow
          label={t(strings.collections.assignWorker, language)}
          value={task.assignedWorkerName || t(strings.collections.unassigned, language)}
        />
        {typeof task.lat === 'number' && typeof task.lng === 'number' ? (
          <MetaRow
            label={t(strings.collections.gpsLabel, language)}
            value={formatCoordinates(task.lat, task.lng)}
          />
        ) : null}
        <MetaRow
          label={t(strings.collections.updatedLabel, language)}
          value={formatRelativeTime(task.updatedAt || task.createdAt) || '—'}
        />
      </SurfaceCard>

      {isUnassignedWorker ? (
        <InfoBanner
          title={t(strings.collections.updateStatus, language)}
          message={t(strings.collections.workerAssignedOnlyHint, language)}
          tone="info"
        />
      ) : null}

      {allowedStatuses.length > 0 ? (
        <SurfaceCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            {t(strings.collections.updateStatus, language)}
          </Text>
          <View style={styles.statusActions}>
            {allowedStatuses.map((nextStatus) => (
              <ActionButton
                key={nextStatus}
                label={t(strings.statuses[nextStatus], language)}
                variant={nextStatus === 'COMPLETED' ? 'primary' : 'secondary'}
                loading={statusMutation.isPending}
                onPress={() => statusMutation.mutate(nextStatus)}
              />
            ))}
          </View>
        </SurfaceCard>
      ) : null}

      {user?.role === 'admin' ? (
        <SurfaceCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            {t(strings.collections.assignWorker, language)}
          </Text>
          {workers.length === 0 ? (
            <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
              {t(strings.collections.noWorkersRegistered, language)}
            </Text>
          ) : (
            <View style={styles.workerList}>
              {workers.map((worker) => {
                const isAssigned = task.assignedWorkerUid === worker.uid;
                return (
                  <Pressable
                    key={worker.uid}
                    onPress={() => assignMutation.mutate(worker)}
                    disabled={assignMutation.isPending}
                    style={[
                      styles.workerRow,
                      {
                        borderColor: isAssigned ? theme.colors.primary : theme.colors.border,
                        backgroundColor: isAssigned
                          ? theme.colors.primarySoft
                          : theme.colors.surfaceSubtle,
                      },
                    ]}
                  >
                    <View>
                      <Text style={[styles.workerName, { color: theme.colors.textPrimary }]}>
                        {worker.displayName}
                      </Text>
                      <Text style={[styles.workerEmail, { color: theme.colors.textSecondary }]}>
                        {worker.email}
                      </Text>
                    </View>
                    {isAssigned ? (
                      <Text style={[styles.assignedTag, { color: theme.colors.primary }]}>
                        {t(strings.statuses.ASSIGNED, language)}
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          )}
        </SurfaceCard>
      ) : null}
    </ScrollView>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.metaRow}>
      <Text style={[styles.metaLabel, { color: theme.colors.textMuted }]}>{label}</Text>
      <Text style={[styles.metaValue, { color: theme.colors.textPrimary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { flex: 1, padding: spacing.lg },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  card: { gap: spacing.md },
  title: { fontSize: 20, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 20 },
  photoSection: { gap: 6 },
  evidencePhoto: {
    width: '100%',
    height: 190,
    borderRadius: radius.md,
  },
  divider: { height: 1 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  metaLabel: { fontSize: 13 },
  metaValue: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  statusActions: { gap: spacing.sm },
  workerList: { gap: spacing.sm },
  workerRow: {
    minHeight: 54,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  workerName: { fontSize: 14, fontWeight: '600' },
  workerEmail: { fontSize: 12 },
  assignedTag: { fontSize: 12, fontWeight: '700' },
});
