import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ActionButton,
  EmptyState,
  FormField,
  InfoBanner,
  StatusIndicator,
  SurfaceCard,
} from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { radius, spacing } from '@/constants/theme';
import { useDeviceLocation } from '@/hooks/useDeviceLocation';
import { useRealtimeWasteData } from '@/hooks/useRealtimeWasteData';
import { useTheme } from '@/hooks/useTheme';
import { convertBlackspotToTask, createCollectionTask } from '@/services/wasteService';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { BlackspotReport, CollectionStatus } from '@/types/domain';
import { formatCoordinates, formatRelativeTime } from '@/utils/mappers';
import { CreateCollectionFormValues, createCollectionSchema } from '@/utils/validation';

type FilterStatus = 'ALL' | CollectionStatus;
const FILTERS: FilterStatus[] = ['ALL', 'PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'];

export default function CollectionsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const language = useSettingsStore((s) => s.language);
  const { collections, blackspots, loading, error } = useRealtimeWasteData();
  const { coordinates, loading: gpsLoading, requestAndCapture } = useDeviceLocation(false);

  const [filter, setFilter] = useState<FilterStatus>('ALL');
  const [showCreate, setShowCreate] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const schema = useMemo(() => createCollectionSchema(language), [language]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateCollectionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', wardOrArea: '', description: '' },
  });

  const createMutation = useMutation({
    mutationFn: async (values: CreateCollectionFormValues) => {
      if (!user) throw new Error(t(strings.auth.signInRequired, language));
      return createCollectionTask(
        {
          title: values.title,
          wardOrArea: values.wardOrArea,
          description: values.description,
          lat: coordinates?.lat,
          lng: coordinates?.lng,
          createdByUid: user.uid,
        },
        language
      );
    },
    onSuccess: () => {
      reset();
      setShowCreate(false);
      setFeedbackError(null);
    },
    onError: (err) => {
      setFeedbackError(err instanceof Error ? err.message : t(strings.common.errorGeneric, language));
    },
  });

  const convertMutation = useMutation({
    mutationFn: async (report: BlackspotReport) => {
      if (!user) throw new Error(t(strings.auth.signInRequired, language));
      return convertBlackspotToTask(report, user.uid, language);
    },
    onError: (err) => {
      setFeedbackError(err instanceof Error ? err.message : t(strings.common.errorGeneric, language));
    },
  });

  const filteredTasks = useMemo(() => {
    if (filter === 'ALL') return collections;
    return collections.filter((task) => task.status === filter);
  }, [collections, filter]);

  const openBlackspots = useMemo(
    () => blackspots.filter((spot) => spot.status === 'OPEN'),
    [blackspots]
  );

  const blackspotImageById = useMemo(() => {
    const map = new Map<string, string>();
    for (const spot of blackspots) {
      if (spot.imageUrl) {
        map.set(spot.id, spot.imageUrl);
      }
    }
    return map;
  }, [blackspots]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.canvas }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.canvas }}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.heading, { color: theme.colors.textPrimary }]}>
          {t(strings.collections.title, language)}
        </Text>
        {user?.role === 'admin' ? (
          <ActionButton
            label={showCreate ? t(strings.common.close, language) : t(strings.collections.createTask, language)}
            icon={showCreate ? 'close-outline' : 'add-outline'}
            variant="secondary"
            onPress={() => setShowCreate((prev) => !prev)}
          />
        ) : null}
      </View>

      {error || feedbackError ? (
        <InfoBanner
          title={t(strings.collections.title, language)}
          message={error || feedbackError || ''}
          tone="danger"
        />
      ) : null}

      {showCreate && user?.role === 'admin' ? (
        <SurfaceCard style={styles.formCard}>
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, onBlur, value } }) => (
              <FormField
                label={t(strings.collections.taskTitle, language)}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.title?.message}
                placeholder={t(strings.collections.taskTitlePlaceholder, language)}
              />
            )}
          />

          <Controller
            control={control}
            name="wardOrArea"
            render={({ field: { onChange, onBlur, value } }) => (
              <FormField
                label={t(strings.collections.wardOrArea, language)}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.wardOrArea?.message}
                placeholder={t(strings.collections.wardPlaceholder, language)}
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, onBlur, value } }) => (
              <FormField
                label={t(strings.collections.description, language)}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.description?.message}
                multiline
                numberOfLines={3}
                placeholder={t(strings.collections.descriptionPlaceholder, language)}
              />
            )}
          />

          <ActionButton
            label={
              coordinates
                ? `${t(strings.collections.gpsLabel, language)}: ${formatCoordinates(coordinates.lat, coordinates.lng)}`
                : t(strings.collections.attachCurrentGps, language)
            }
            icon="locate-outline"
            variant="outline"
            loading={gpsLoading}
            onPress={() => void requestAndCapture()}
          />

          <ActionButton
            label={t(strings.common.save, language)}
            icon="checkmark-outline"
            loading={createMutation.isPending}
            onPress={handleSubmit((vals) => createMutation.mutate(vals))}
          />
        </SurfaceCard>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {FILTERS.map((item) => {
          const active = filter === item;
          const label =
            item === 'ALL' ? t(strings.collections.all, language) : t(strings.statuses[item], language);
          return (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.filterTab,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? theme.colors.primaryOn : theme.colors.textSecondary },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon="checkbox-outline"
          title={t(strings.collections.emptyTitle, language)}
          body={t(strings.collections.emptyBody, language)}
        />
      ) : (
        <View style={styles.listGap}>
          {filteredTasks.map((task) => {
            const taskPhoto =
              task.sourceImageUrl ||
              (task.sourceBlackspotId ? blackspotImageById.get(task.sourceBlackspotId) : undefined);

            return (
              <Pressable key={task.id} onPress={() => router.push(`/collection/${task.id}`)}>
                <SurfaceCard style={styles.taskCard}>
                  <View style={styles.taskHeader}>
                    <Text style={[styles.taskTitle, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                      {task.title}
                    </Text>
                    <StatusIndicator
                      status={task.status}
                      label={t(strings.statuses[task.status], language)}
                    />
                  </View>
                  {taskPhoto ? (
                    <Image source={{ uri: taskPhoto }} style={styles.cardPhoto} resizeMode="cover" />
                  ) : null}
                  <Text style={[styles.taskDesc, { color: theme.colors.textSecondary }]} numberOfLines={2}>
                    {task.description}
                  </Text>
                  <Text style={[styles.taskMeta, { color: theme.colors.textMuted }]}>
                    {[
                      task.wardOrArea || null,
                      task.assignedWorkerName || t(strings.collections.unassigned, language),
                      formatRelativeTime(task.updatedAt || task.createdAt) || null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                </SurfaceCard>
              </Pressable>
            );
          })}
        </View>
      )}

      {user?.role === 'admin' && openBlackspots.length > 0 ? (
        <View style={styles.blackspotSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            {t(strings.collections.openBlackspotsSection, language)}
          </Text>
          {openBlackspots.map((spot) => (
            <SurfaceCard key={spot.id} style={styles.taskCard}>
              {spot.imageUrl ? (
                <Image source={{ uri: spot.imageUrl }} style={styles.cardPhoto} resizeMode="cover" />
              ) : null}
              <Text style={[styles.taskTitle, { color: theme.colors.textPrimary }]}>
                {spot.description}
              </Text>
              <Text style={[styles.taskMeta, { color: theme.colors.textMuted }]}>
                {`${formatCoordinates(spot.lat, spot.lng)} · ${formatRelativeTime(spot.timestamp)}`}
              </Text>
              <ActionButton
                label={t(strings.collections.convertToTask, language)}
                icon="arrow-forward-circle-outline"
                variant="secondary"
                loading={convertMutation.isPending}
                onPress={() => convertMutation.mutate(spot)}
              />
            </SurfaceCard>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  heading: { fontSize: 22, fontWeight: '700' },
  formCard: { gap: spacing.md },
  filterRow: { gap: spacing.sm },
  filterTab: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
  },
  filterText: { fontSize: 13, fontWeight: '600' },
  listGap: { gap: spacing.md },
  taskCard: { gap: 8 },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardPhoto: {
    width: '100%',
    height: 150,
    borderRadius: radius.md,
  },
  taskTitle: { fontSize: 15, fontWeight: '700', flex: 1 },
  taskDesc: { fontSize: 13, lineHeight: 19 },
  taskMeta: { fontSize: 12, fontVariant: ['tabular-nums'] },
  blackspotSection: { gap: spacing.md, marginTop: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
});
