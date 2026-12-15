import { useEffect, useState } from 'react';
import { AlertTriangle, Info, MapPin, User } from 'lucide-react';
import { AppStrings, Blackspot, Language, TractorState } from './strings';
import { MapScreen } from './components/MapScreen';
import { ReportScreen } from './components/ReportScreen';
import { WasteGuideScreen } from './components/WasteGuideScreen';
import { AdminScreen } from './components/AdminScreen';

const STORAGE_KEY = 'grama_waste_tracker_blackspots';

const DEFAULT_TRACTOR: TractorState = {
  lat: 12.9716,
  lng: 77.5946,
  status: 'active',
};

function loadBlackspots(): Blackspot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [selectedTab, setSelectedTab] = useState<number>(0);
  const [language, setLanguage] = useState<Language>('en');
  const [tractor] = useState<TractorState>(DEFAULT_TRACTOR);
  const [blackspots, setBlackspots] = useState<Blackspot[]>(loadBlackspots);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(blackspots));
    } catch {
      // Ignore storage quota errors
    }
  }, [blackspots]);

  const handleAddBlackspot = (spot: Blackspot) => {
    setBlackspots((prev) => [spot, ...prev]);
  };

  const navItems = [
    { id: 0, label: AppStrings.liveMap[language], icon: MapPin },
    { id: 1, label: AppStrings.report[language], icon: AlertTriangle },
    { id: 2, label: AppStrings.wasteGuide[language], icon: Info },
    { id: 3, label: AppStrings.admin[language], icon: User },
  ];

  return (
    <div className="flex h-dvh w-full flex-col bg-[#FFFBFE] text-[#1C1B1F]">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-black/10 bg-[#FFFBFE] px-4">
        <h1 className="truncate text-xl font-medium text-[#1C1B1F]">
          {AppStrings.appTitle[language]}
        </h1>

        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-medium ${
              language === 'en' ? 'text-blue-600' : 'text-gray-500'
            }`}
          >
            EN
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={language === 'kn'}
            aria-label="Toggle language between English and Kannada"
            onClick={() => setLanguage((prev) => (prev === 'en' ? 'kn' : 'en'))}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              language === 'kn' ? 'bg-[#6650a4]' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                language === 'kn' ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <span
            className={`text-xs font-medium ${
              language === 'kn' ? 'text-blue-600' : 'text-gray-500'
            }`}
          >
            ಕನ್ನಡ
          </span>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 overflow-hidden">
        {selectedTab === 0 && <MapScreen language={language} tractor={tractor} />}
        {selectedTab === 1 && (
          <ReportScreen language={language} onAddBlackspot={handleAddBlackspot} />
        )}
        {selectedTab === 2 && <WasteGuideScreen language={language} />}
        {selectedTab === 3 && (
          <AdminScreen
            language={language}
            tractor={tractor}
            blackspots={blackspots}
          />
        )}
      </main>

      <nav className="grid h-20 shrink-0 grid-cols-4 border-t border-black/10 bg-[#F3EDF7]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = selectedTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedTab(item.id)}
              className="flex flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium"
            >
              <span
                className={`flex h-8 w-16 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-[#E8DEF8] text-[#1D192B]' : 'text-[#49454F]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span
                className={`truncate ${
                  active ? 'font-semibold text-[#1D192B]' : 'text-[#49454F]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
