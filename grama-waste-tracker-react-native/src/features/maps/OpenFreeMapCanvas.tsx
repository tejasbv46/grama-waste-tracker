import { Ionicons } from '@expo/vector-icons';
import {
  Camera,
  Map as MapLibreMap,
  Marker,
  UserLocation,
} from '@maplibre/maplibre-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  DEFAULT_CAMERA_CENTER,
  DEFAULT_CAMERA_ZOOM,
  DEFAULT_OPENFREEMAP_STYLE_URL,
} from '@/constants/map';
import { useTheme } from '@/hooks/useTheme';
import { BlackspotReport, CollectionTask, TractorLocation } from '@/types/domain';

export type SelectedMapEntity =
  | { type: 'tractor'; data: TractorLocation }
  | { type: 'blackspot'; data: BlackspotReport }
  | { type: 'task'; data: CollectionTask };

export type MapTileLoadState = 'loading' | 'loaded' | 'error';

interface OpenFreeMapCanvasProps {
  centerCoordinate: [number, number] | null;
  zoomLevel?: number;
  showUserLocation: boolean;
  tractor: TractorLocation | null;
  blackspots: BlackspotReport[];
  tasks: CollectionTask[];
  onSelectEntity: (entity: SelectedMapEntity) => void;
  onTileLoadStateChange?: (state: MapTileLoadState) => void;
}

export function OpenFreeMapCanvas({
  centerCoordinate,
  zoomLevel = DEFAULT_CAMERA_ZOOM,
  showUserLocation,
  tractor,
  blackspots,
  tasks,
  onSelectEntity,
  onTileLoadStateChange,
}: OpenFreeMapCanvasProps) {
  const theme = useTheme();
  const targetCenter = centerCoordinate ?? DEFAULT_CAMERA_CENTER;

  return (
    <MapLibreMap
      style={styles.map}
      mapStyle={DEFAULT_OPENFREEMAP_STYLE_URL}
      logo={false}
      attribution={false}
      compass
      onWillStartLoadingMap={() => onTileLoadStateChange?.('loading')}
      onDidFinishLoadingStyle={() => onTileLoadStateChange?.('loaded')}
      onDidFinishLoadingMap={() => onTileLoadStateChange?.('loaded')}
      onDidFailLoadingMap={() => onTileLoadStateChange?.('error')}
    >
      <Camera center={targetCenter} zoom={zoomLevel} duration={650} />

      {showUserLocation ? <UserLocation /> : null}

      {tractor ? (
        <Marker
          id="tractor-marker"
          lngLat={[tractor.lng, tractor.lat]}
          onPress={() => onSelectEntity({ type: 'tractor', data: tractor })}
        >
          <View
            accessibilityLabel="Waste Collection Tractor"
            style={[
              styles.markerPin,
              {
                backgroundColor: theme.colors.success,
                borderColor: '#FFFFFF',
              },
            ]}
          >
            <Ionicons name="bus" size={16} color="#FFFFFF" />
          </View>
        </Marker>
      ) : null}

      {blackspots.map((spot) => (
        <Marker
          key={`bs-${spot.id}`}
          id={`bs-${spot.id}`}
          lngLat={[spot.lng, spot.lat]}
          onPress={() => onSelectEntity({ type: 'blackspot', data: spot })}
        >
          <View
            accessibilityLabel="Reported Blackspot"
            style={[
              styles.markerPin,
              {
                backgroundColor: theme.colors.danger,
                borderColor: '#FFFFFF',
              },
            ]}
          >
            <Ionicons name="alert" size={16} color="#FFFFFF" />
          </View>
        </Marker>
      ))}

      {tasks
        .filter((task) => typeof task.lat === 'number' && typeof task.lng === 'number')
        .map((task) => (
          <Marker
            key={`task-${task.id}`}
            id={`task-${task.id}`}
            lngLat={[task.lng as number, task.lat as number]}
            onPress={() => onSelectEntity({ type: 'task', data: task })}
          >
            <View
              accessibilityLabel={task.title}
              style={[
                styles.markerPin,
                {
                  backgroundColor: theme.colors.info,
                  borderColor: '#FFFFFF',
                },
              ]}
            >
              <Ionicons name="checkbox" size={15} color="#FFFFFF" />
            </View>
          </Marker>
        ))}
    </MapLibreMap>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  markerPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
