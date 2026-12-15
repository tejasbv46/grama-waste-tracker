import { AppStrings, Language } from '../strings';

interface WasteGuideScreenProps {
  language: Language;
}

export function WasteGuideScreen({ language }: WasteGuideScreenProps) {
  return (
    <div className="mx-auto flex h-full w-full max-w-xl flex-col overflow-y-auto p-4">
      <h2 className="mb-4 text-2xl font-normal text-[#1C1B1F]">
        {AppStrings.wasteTitle[language]}
      </h2>

      <div className="mb-4 w-full rounded-xl bg-[#FFF9C4] p-4 shadow-sm">
        <h3 className="mb-2 text-xl font-medium text-[#1C1B1F]">
          {AppStrings.dryWaste[language]}
        </h3>
        <p className="whitespace-pre-line text-sm leading-6 text-[#1C1B1F]">
          {AppStrings.dryItems[language]}
        </p>
      </div>

      <div className="mb-4 w-full rounded-xl bg-[#C8E6C9] p-4 shadow-sm">
        <h3 className="mb-2 text-xl font-medium text-[#1C1B1F]">
          {AppStrings.wetWaste[language]}
        </h3>
        <p className="whitespace-pre-line text-sm leading-6 text-[#1C1B1F]">
          {AppStrings.wetItems[language]}
        </p>
      </div>

      <div className="w-full rounded-xl bg-[#E3F2FD] p-4 shadow-sm">
        <p className="text-base font-medium text-[#1C1B1F]">
          {AppStrings.tip[language]}
        </p>
      </div>
    </div>
  );
}
