import { ChangeEvent, useRef, useState } from 'react';
import { Loader2, MapPin, Plus } from 'lucide-react';
import { AppStrings, Blackspot, Language } from '../strings';

interface ReportScreenProps {
  language: Language;
  onAddBlackspot: (spot: Blackspot) => void;
}

export function ReportScreen({ language, onAddBlackspot }: ReportScreenProps) {
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    setIsUploading(true);
    setSubmitted(false);

    const finishSubmit = (lat: number, lng: number) => {
      onAddBlackspot({
        id: `spot_${Date.now()}`,
        lat,
        lng,
        description: description.trim() || AppStrings.blackspot[language],
        imageUrl: imagePreview ?? undefined,
        timestamp: Date.now(),
      });
      setDescription('');
      setImagePreview(null);
      setIsUploading(false);
      setSubmitted(true);
    };

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => finishSubmit(pos.coords.latitude, pos.coords.longitude),
        () => {
          const jitterLat = (Math.random() - 0.5) * 0.008;
          const jitterLng = (Math.random() - 0.5) * 0.008;
          finishSubmit(12.9716 + jitterLat, 77.5946 + jitterLng);
        },
        { timeout: 3000 }
      );
    } else {
      finishSubmit(12.9716, 77.5946);
    }
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-xl flex-col items-center overflow-y-auto p-4">
      <h2 className="mb-4 text-2xl font-normal text-[#1C1B1F]">
        {AppStrings.reportBlackspot[language]}
      </h2>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {imagePreview ? (
        <>
          <div className="mb-4 h-52 w-full overflow-hidden rounded-xl border border-black/10 bg-gray-100 shadow-sm">
            <img
              src={imagePreview}
              alt="Captured blackspot"
              className="h-full w-full object-cover"
            />
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mb-4 w-full rounded-full border border-[#79747E] px-4 py-2.5 text-sm font-medium text-[#6650a4] transition hover:bg-[#6650a4]/5"
          >
            {AppStrings.retakePhoto[language]}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mb-4 flex h-32 w-full flex-col items-center justify-center gap-1 rounded-3xl bg-[#E0E0E0] text-gray-600 transition hover:bg-[#d5d5d5]"
        >
          <Plus className="h-10 w-10 text-gray-500" />
          <span className="text-sm font-medium text-gray-600">
            {AppStrings.takePhoto[language]}
          </span>
        </button>
      )}

      <div className="mb-4 w-full">
        <label className="mb-1 block text-xs font-medium text-gray-600">
          {AppStrings.describeIssue[language]}
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder={AppStrings.describeIssue[language]}
          className="w-full rounded-lg border border-[#79747E] bg-white px-3 py-2.5 text-sm text-[#1C1B1F] outline-none focus:border-2 focus:border-[#6650a4]"
        />
      </div>

      <div className="mb-4 flex w-full items-center gap-2 rounded-xl bg-[#E3F2FD] px-3 py-3 text-sm text-[#1C1B1F]">
        <MapPin className="h-5 w-5 shrink-0 text-[#2196F3]" />
        <span>{AppStrings.gpsAttached[language]}</span>
      </div>

      <button
        type="button"
        disabled={isUploading}
        onClick={handleSubmit}
        className="flex w-full items-center justify-center rounded-full bg-[#E53935] px-4 py-3 text-base font-medium text-white shadow-sm transition hover:bg-[#d32f2f] disabled:opacity-60"
      >
        {isUploading ? (
          <Loader2 className="h-5 w-5 animate-spin text-white" />
        ) : (
          AppStrings.submit[language]
        )}
      </button>

      {submitted && (
        <p className="mt-4 text-base font-medium text-[#4CAF50]">
          {AppStrings.submitted[language]}
        </p>
      )}
    </div>
  );
}
