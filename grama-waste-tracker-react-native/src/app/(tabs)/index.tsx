import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { formatRelativeTime } from '@/utils/mappers';

export default function DashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const language = useSettingsStore((s) => s.language);
  const { tractor, collections, metrics, loading, error } = useRealtimeWasteData();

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
      <View style={styles.greetingBlock}>
        <Text style={[styles.greetingTitle, { color: theme.colors.textPrimary }]}>
          {t(strings.dashboard.greeting, language)}
        </Text>
        <Text style={[styles.greetingSub, { color: theme.colors.textSecondary }]}>
          {user ? `${user.displayName} · ${t(strings.roles[user.role], language)}` : ''}
        </Text>
      </View>

      {error ? (
        <InfoBanner
          title={t(strings.dashboard.realtimeSync, language)}
          message={error}
          tone="danger"
        />
      ) : null}

      <SurfaceCard style={styles.tractorCard}>
        <View style={styles.rowBetween}>
          <View style={styles.tractorRow}>
            <View
              style={[
                styles.tractorDot,
                {
                  backgroundColor:
                    tractor?.status === 'active' ? theme.colors.success : theme.colors.textMuted,
                },
              ]}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardHeading, { color: theme.colors.textPrimary }]}>
                {t(strings.map.tractorTitle, language)}
              </Text>
              <Text style={[styles.mutedText, { color: theme.colors.textSecondary }]}>
                {tractor?.status === 'active'
                  ? t(strings.dashboard.tractorStatusActive, language)
                  : t(strings.dashboard.tractorStatusIdle, language)}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/map')}
            style={[styles.inlineAction, { backgroundColor: theme.colors.primarySoft }]}
          >
            <Ionicons name="navigate-outline" size={16} color={theme.colors.primary} />
            <Text style={[styles.inlineActionText, { color: theme.colors.primary }]}>
              {t(strings.tabs.map, language)}
            </Text>
          </Pressable>
        </View>
      </SurfaceCard>

      <SurfaceCard style={styles.progressCard}>
        <View style={styles.rowBetween}>
          <Text style={[styles.cardHeading, { color: theme.colors.textPrimary }]}>
            {t(strings.dashboard.todayProgress, language)}
          </Text>
          <Text style={[styles.tabularBig, { color: theme.colors.primary }]}>
            {metrics.todayProgressPercent}%
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceSubtle }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${metrics.todayProgressPercent}%`,
                backgroundColor: theme.colors.primary,
              },
            ]}
          />
        </View>
        <Text style={[styles.mutedText, { color: theme.colors.textSecondary }]}>
          {`${metrics.todayCompletedCount} / ${metrics.todayTotalCount} ${t(strings.dashboard.completed, language)}`}
        </Text>
      </SurfaceCard>

      <View style={styles.kpiGrid}>
        <KpiCard
          label={t(strings.dashboard.completed, language)}
          value={metrics.completedCount}
          accent={theme.colors.success}
        />
        <KpiCard
          label={t(strings.dashboard.pending, language)}
          value={metrics.pendingCount}
          accent={theme.colors.warning}
        />
        <KpiCard
          label={t(strings.dashboard.inProgress, language)}
          value={metrics.inProgressCount}
          accent={theme.colors.info}
        />
        <KpiCard
          label={
            user?.role === 'admin'
              ? t(strings.dashboard.workers, language)
              : t(strings.dashboard.openBlackspots, language)
          }
          value={user?.role === 'admin' ? metrics.totalWorkers : metrics.openBlackspotsCount}
          accent={theme.colors.primary}
        />
      </View>

      <View style={styles.quickRow}>
        <ActionButton
          label={t(strings.tabs.report, language)}
          icon="camera-outline"
          variant="primary"
          onPress={() => router.push('/(tabs)/report')}
          style={{ flex: 1 }}
        />
        <ActionButton
          label={t(strings.tabs.guide, language)}
          icon="book-outline"
          variant="secondary"
          onPress={() => router.push('/guide')}
          style={{ flex: 1 }}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          {t(strings.dashboard.recentActivity, language)}
        </Text>
      </View>

      {collections.length === 0 ? (
        <EmptyState
          icon="leaf-outline"
          title={t(strings.dashboard.noActivityTitle, language)}
          body={t(strings.dashboard.noActivityBody, language)}
        />
      ) : (
        <View style={styles.listGap}>
          {collections.slice(0, 6).map((task) => (
            <Pressable
              key={task.id}
              onPress={() => router.push(`/collection/${task.id}`)}
            >
              <SurfaceCard style={styles.activityItem}>
                <View style={styles.rowBetween}>
                  <Text
                    style={[styles.activityTitle, { color: theme.colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {task.title}
                  </Text>
                  <StatusIndicator
                    status={task.status}
                    label={t(strings.statuses[task.status], language)}
                  />
                </View>
                <Text style={[styles.mutedText, { color: theme.colors.textSecondary }]}>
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
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function KpiCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  const theme = useTheme();
  return (
    <SurfaceCard style={styles.kpiCard}>
      <Text style={[styles.kpiValue, { color: accent }]}>{value}</Text>
      <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]} numberOfLines={2}>
        {label}
      </Text>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  greetingBlock: { gap: 2 },
  greetingTitle: { fontSize: 22, fontWeight: '700' },
  greetingSub: { fontSize: 13 },
  tractorCard: { gap: spacing.sm },
  tractorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  tractorDot: { width: 12, height: 12, borderRadius: 6 },
  cardHeading: { fontSize: 15, fontWeight: '700' },
  mutedText: { fontSize: 13, lineHeight: 18 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  inlineAction: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  inlineActionText: { fontSize: 13, fontWeight: '600' },
  progressCard: { gap: spacing.sm },
  tabularBig: { fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  progressTrack: { height: 10, borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  kpiCard: {
    width: '47.5%',
    gap: 4,
  },
  kpiValue: {
    fontSize: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  kpiLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  sectionHeader: {
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  listGap: {
    gap: spacing.md,
  },
  activityItem: {
    gap: 6,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
});
