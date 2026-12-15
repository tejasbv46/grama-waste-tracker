import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton, FormField, InfoBanner, SurfaceCard } from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { radius, spacing } from '@/constants/theme';
import { useDeviceLocation } from '@/hooks/useDeviceLocation';
import { useTheme } from '@/hooks/useTheme';
import { submitBlackspotReport } from '@/services/wasteService';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { formatCoordinates } from '@/utils/mappers';
import { BlackspotReportFormValues, createBlackspotReportSchema } from '@/utils/validation';

export default function ReportBlackspotScreen() {
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);
  const language = useSettingsStore((s) => s.language);
  const {
    permissionStatus,
    coordinates,
    loading: gpsLoading,
    error: gpsError,
    requestAndCapture,
    openDeviceSettings,
  } = useDeviceLocation(false);

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const schema = useMemo(() => createBlackspotReportSchema(language), [language]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlackspotReportFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { description: '' },
  });

  const pickFromCamera = async () => {
    setCameraError(null);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setCameraError(t(strings.report.cameraPermissionError, language));
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.75,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const pickFromGallery = async () => {
    setCameraError(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setCameraError(t(strings.report.galleryPermissionError, language));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.75,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const submitMutation = useMutation({
    mutationFn: async (values: BlackspotReportFormValues) => {
      if (!user) throw new Error(t(strings.auth.signInRequired, language));
      const resolvedCoords = coordinates ?? (await requestAndCapture());
      if (!resolvedCoords) {
        throw new Error(t(strings.report.gpsRequiredError, language));
      }

      return submitBlackspotReport(
        {
          description: values.description,
          lat: resolvedCoords.lat,
          lng: resolvedCoords.lng,
          photoUri: photoUri ?? undefined,
          reportedByUid: user.uid,
        },
        language
      );
    },
    onSuccess: () => {
      reset();
      setPhotoUri(null);
      setSuccessMessage(t(strings.report.submittedSuccess, language));
    },
  });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.canvas }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headerBlock}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          {t(strings.report.title, language)}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {t(strings.report.subtitle, language)}
        </Text>
      </View>

      {successMessage ? (
        <InfoBanner title={t(strings.report.title, language)} message={successMessage} tone="success" />
      ) : null}

      {submitMutation.isError ? (
        <InfoBanner
          title={t(strings.report.title, language)}
          message={
            submitMutation.error instanceof Error
              ? submitMutation.error.message
              : t(strings.common.errorGeneric, language)
          }
          tone="danger"
        />
      ) : null}

      {cameraError ? (
        <InfoBanner
          title={t(strings.profile.cameraPermission, language)}
          message={cameraError}
          tone="warning"
        />
      ) : null}

      <SurfaceCard style={styles.card}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.preview} resizeMode="cover" />
        ) : (
          <View style={[styles.previewPlaceholder, { backgroundColor: theme.colors.surfaceSubtle }]}>
            <Ionicons name="camera-outline" size={32} color={theme.colors.textMuted} />
          </View>
        )}

        <View style={styles.photoRow}>
          <ActionButton
            label={photoUri ? t(strings.report.retakePhoto, language) : t(strings.report.takePhoto, language)}
            icon="camera-outline"
            variant="secondary"
            onPress={() => void pickFromCamera()}
            style={{ flex: 1 }}
          />
          <ActionButton
            label={t(strings.report.choosePhoto, language)}
            icon="images-outline"
            variant="outline"
            onPress={() => void pickFromGallery()}
            style={{ flex: 1 }}
          />
        </View>
      </SurfaceCard>

      <SurfaceCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          {t(strings.report.gpsCaptureTitle, language)}
        </Text>
        <Text style={[styles.gpsCoords, { color: coordinates ? theme.colors.success : theme.colors.textSecondary }]}>
          {coordinates
            ? `${formatCoordinates(coordinates.lat, coordinates.lng)}${
                coordinates.accuracyMeters ? ` (±${Math.round(coordinates.accuracyMeters)}m)` : ''
              }`
            : t(strings.report.gpsPending, language)}
        </Text>
        {gpsError ? (
          <Text style={[styles.errorText, { color: theme.colors.danger }]}>{gpsError}</Text>
        ) : null}
        <View style={styles.photoRow}>
          <ActionButton
            label={t(strings.report.captureGpsButton, language)}
            icon="locate-outline"
            variant="secondary"
            loading={gpsLoading}
            onPress={() => void requestAndCapture()}
            style={{ flex: 1 }}
          />
          {permissionStatus === Location.PermissionStatus.DENIED ? (
            <ActionButton
              label={t(strings.profile.openSettings, language)}
              variant="outline"
              onPress={() => void openDeviceSettings()}
              style={{ flex: 1 }}
            />
          ) : null}
        </View>
      </SurfaceCard>

      <SurfaceCard style={styles.card}>
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormField
              label={t(strings.report.describeIssue, language)}
              value={value}
              onChangeText={(text) => {
                setSuccessMessage(null);
                onChange(text);
              }}
              onBlur={onBlur}
              error={errors.description?.message}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={{ minHeight: 100 }}
              placeholder={t(strings.report.describePlaceholder, language)}
            />
          )}
        />

        <ActionButton
          label={
            submitMutation.isPending
              ? t(strings.report.submitting, language)
              : t(strings.report.submit, language)
          }
          icon="send-outline"
          loading={submitMutation.isPending}
          onPress={handleSubmit((vals) => submitMutation.mutate(vals))}
        />
      </SurfaceCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  headerBlock: { gap: 4 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 13, lineHeight: 19 },
  card: { gap: spacing.md },
  preview: {
    width: '100%',
    height: 200,
    borderRadius: radius.md,
  },
  previewPlaceholder: {
    width: '100%',
    height: 140,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoRow: { flexDirection: 'row', gap: spacing.sm },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  gpsCoords: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  errorText: { fontSize: 12 },
});
