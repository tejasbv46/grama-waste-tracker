import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';

export const OPENFREEMAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

export interface MapMarkerItem {
  id: string;
  lat: number;
  lng: number;
  title: string;
  snippet?: string;
  color: 'green' | 'red';
}

interface OpenFreeMapProps {
  center: [number, number];
  zoom: number;
  markers: MapMarkerItem[];
}

function createPinElement(color: 'green' | 'red'): HTMLDivElement {
  const fill = color === 'green' ? '#2E7D32' : '#D32F2F';
  const el = document.createElement('div');
  el.style.width = '32px';
  el.style.height = '42px';
  el.style.cursor = 'pointer';
  el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
    <path d="M16 1C7.7 1 1 7.7 1 16c0 10.5 15 25 15 25s15-14.5 15-25C31 7.7 24.3 1 16 1z" fill="${fill}" stroke="#FFFFFF" stroke-width="2"/>
    <circle cx="16" cy="15" r="5.5" fill="#FFFFFF"/>
  </svg>`;
  return el;
}

export function OpenFreeMap({ center, zoom, markers }: OpenFreeMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: OPENFREEMAP_STYLE_URL,
      center: [center[1], center[0]],
      zoom,
    });

    map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.easeTo({
      center: [center[1], center[0]],
      zoom,
      duration: 400,
    });
  }, [center[0], center[1], zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    markers.forEach((item) => {
      const popupContent = document.createElement('div');
      const titleEl = document.createElement('div');
      titleEl.style.fontWeight = '600';
      titleEl.style.fontSize = '13px';
      titleEl.textContent = item.title;
      popupContent.appendChild(titleEl);

      if (item.snippet) {
        const snippetEl = document.createElement('div');
        snippetEl.style.marginTop = '2px';
        snippetEl.style.fontSize = '12px';
        snippetEl.style.color = '#555';
        snippetEl.textContent = item.snippet;
        popupContent.appendChild(snippetEl);
      }

      const popup = new maplibregl.Popup({ offset: 32 }).setDOMContent(popupContent);

      const marker = new maplibregl.Marker({
        element: createPinElement(item.color),
        anchor: 'bottom',
      })
        .setLngLat([item.lng, item.lat])
        .setPopup(popup)
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [markers]);

  return <div ref={containerRef} className="h-full w-full z-0" />;
}
