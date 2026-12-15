import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SurfaceCard } from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function WasteGuideScreen() {
  const theme = useTheme();
  const language = useSettingsStore((s) => s.language);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.canvas }}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerBlock}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          {t(strings.guide.title, language)}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {t(strings.guide.subtitle, language)}
        </Text>
      </View>

      <SurfaceCard style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="cube-outline" size={22} color={theme.colors.info} />
          <Text style={[styles.cardTitle, { color: theme.colors.info }]}>
            {t(strings.guide.dryTitle, language)}
          </Text>
        </View>
        {strings.guide.dryItems[language].map((item) => (
          <View key={item} style={styles.bulletRow}>
            <Ionicons name="checkmark-circle" size={16} color={theme.colors.info} />
            <Text style={[styles.bulletText, { color: theme.colors.textPrimary }]}>{item}</Text>
          </View>
        ))}
      </SurfaceCard>

      <SurfaceCard style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="leaf-outline" size={22} color={theme.colors.success} />
          <Text style={[styles.cardTitle, { color: theme.colors.success }]}>
            {t(strings.guide.wetTitle, language)}
          </Text>
        </View>
        {strings.guide.wetItems[language].map((item) => (
          <View key={item} style={styles.bulletRow}>
            <Ionicons name="checkmark-circle" size={16} color={theme.colors.success} />
            <Text style={[styles.bulletText, { color: theme.colors.textPrimary }]}>{item}</Text>
          </View>
        ))}
      </SurfaceCard>

      <SurfaceCard style={[styles.card, { backgroundColor: theme.colors.primarySoft }]}>
        <Text style={[styles.cardTitle, { color: theme.colors.primary }]}>
          {t(strings.guide.tipTitle, language)}
        </Text>
        <Text style={[styles.bulletText, { color: theme.colors.textPrimary }]}>
          {t(strings.guide.tipBody, language)}
        </Text>
      </SurfaceCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  headerBlock: { gap: 4 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  card: { gap: spacing.sm },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bulletText: { fontSize: 14, lineHeight: 20, flex: 1 },
});
