import { AppStrings, Blackspot, Language, TractorState } from '../strings';
import { OpenFreeMap, MapMarkerItem } from './OpenFreeMap';

interface AdminScreenProps {
  language: Language;
  tractor: TractorState;
  blackspots: Blackspot[];
}

export function AdminScreen({ language, tractor, blackspots }: AdminScreenProps) {
  const markers: MapMarkerItem[] = [
    {
      id: 'tractor',
      lat: tractor.lat,
      lng: tractor.lng,
      title: 'Kachara Gaadi',
      snippet: 'Live Tractor Location',
      color: 'green',
    },
    ...blackspots.map((spot) => ({
      id: spot.id,
      lat: spot.lat,
      lng: spot.lng,
      title: AppStrings.blackspot[language],
      snippet: spot.description,
      color: 'red' as const,
    })),
  ];

  return (
    <div className="relative h-full w-full">
      <OpenFreeMap center={[12.9716, 77.5946]} zoom={13} markers={markers} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] p-4">
        <div className="pointer-events-auto flex items-center justify-between rounded-xl bg-[#1565C0] px-4 py-4 shadow-md">
          <span className="text-base font-medium text-white">
            {AppStrings.adminPanel[language]}
          </span>
          <span className="text-base font-semibold text-[#FFEB3B]">
            {blackspots.length} {AppStrings.reports[language]}
          </span>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[500] p-4">
        <div className="pointer-events-auto flex items-center justify-evenly rounded-xl bg-white px-4 py-3 text-sm font-medium text-[#1C1B1F] shadow-md">
          <span>🟢 {AppStrings.tractor[language]}</span>
          <span>🔴 {AppStrings.blackspot[language]}</span>
        </div>
      </div>
    </div>
  );
}
