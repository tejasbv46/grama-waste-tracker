export const DEFAULT_OPENFREEMAP_STYLE_URL =
  process.env.EXPO_PUBLIC_MAP_STYLE_URL?.trim() ||
  'https://tiles.openfreemap.org/styles/liberty';

// Fallback viewport (Karnataka, India) used only before live tractor or user GPS coordinates arrive.
// Never displayed as a fake marker.
export const DEFAULT_CAMERA_CENTER: [number, number] = [77.5946, 12.9716];
export const DEFAULT_CAMERA_ZOOM = 13.5;
