import { MapPin } from 'lucide-react';
import { AppStrings, Language, TractorState } from '../strings';
import { OpenFreeMap } from './OpenFreeMap';

interface MapScreenProps {
  language: Language;
  tractor: TractorState;
}

export function MapScreen({ language, tractor }: MapScreenProps) {
  const statusText =
    tractor.status === 'active'
      ? AppStrings.tractorNearby[language]
      : AppStrings.fetching[language];

  return (
    <div className="relative h-full w-full">
      <OpenFreeMap
        center={[tractor.lat, tractor.lng]}
        zoom={15}
        markers={[
          {
            id: 'tractor',
            lat: tractor.lat,
            lng: tractor.lng,
            title: 'Kachara Gaadi',
            snippet: 'Waste Collection Tractor',
            color: 'green',
          },
        ]}
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] p-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-xl bg-[#4CAF50] px-4 py-4 text-white shadow-md">
          <MapPin className="h-5 w-5 shrink-0 text-white" />
          <span className="text-base font-medium">{statusText}</span>
        </div>
      </div>
    </div>
  );
}
