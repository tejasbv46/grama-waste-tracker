import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Grama Waste Tracker',
  slug: 'grama-waste-tracker',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: 'gramawastetracker',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.gramawaste.tracker',
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        'Grama Waste Tracker uses your foreground location to center the live village map and attach verified GPS coordinates to blackspot waste reports.',
      NSCameraUsageDescription:
        'Grama Waste Tracker uses the camera so you can photograph waste blackspots for Gram Panchayat cleanup.',
      NSPhotoLibraryUsageDescription:
        'Grama Waste Tracker accesses your photo library when you choose an existing photo for a waste report.',
    },
  },
  android: {
    package: 'com.gramawaste.tracker',
    permissions: [
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.CAMERA',
      'android.permission.INTERNET',
    ],
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.ACCESS_BACKGROUND_LOCATION',
    ],
  },
  plugins: [
    'expo-router',
    'expo-dev-client',
    '@maplibre/maplibre-react-native',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Allow Grama Waste Tracker to access your location while using the app to show nearby waste collection points and attach verified GPS coordinates to reports.',
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        isAndroidBackgroundLocationEnabled: false,
        isIosBackgroundLocationEnabled: false,
      },
    ],
    [
      'expo-image-picker',
      {
        cameraPermission:
          'Allow Grama Waste Tracker to take photos of waste blackspots.',
        photosPermission:
          'Allow Grama Waste Tracker to select photos of waste blackspots from your library.',
        microphonePermission: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
});
