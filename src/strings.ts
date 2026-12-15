export type Language = 'en' | 'kn';

export interface Blackspot {
  id: string;
  lat: number;
  lng: number;
  description: string;
  imageUrl?: string;
  timestamp: number;
}

export interface TractorState {
  lat: number;
  lng: number;
  status: 'active' | 'idle';
}

export const AppStrings = {
  appTitle: { en: 'Grama Waste Tracker', kn: 'ಗ್ರಾಮ ತ್ಯಾಜ್ಯ ಟ್ರ್ಯಾಕರ್' },
  liveMap: { en: 'Live Map', kn: 'ನೇರ ನಕ್ಷೆ' },
  report: { en: 'Report', kn: 'ವರದಿ' },
  wasteGuide: { en: 'Waste Guide', kn: 'ತ್ಯಾಜ್ಯ ಮಾರ್ಗದರ್ಶಿ' },
  admin: { en: 'Admin', kn: 'ಆಡಳಿತ' },
  tractorNearby: {
    en: '🚛 Tractor is 2 streets away!',
    kn: '🚛 ಟ್ರ್ಯಾಕ್ಟರ್ 2 ಬೀದಿ ದೂರದಲ್ಲಿದೆ!',
  },
  fetching: {
    en: 'Fetching tractor location...',
    kn: 'ಟ್ರ್ಯಾಕ್ಟರ್ ಸ್ಥಳ ತರುತ್ತಿದೆ...',
  },
  reportBlackspot: { en: 'Report Blackspot', kn: 'ಕಪ್ಪು ಚುಕ್ಕೆ ವರದಿ ಮಾಡಿ' },
  takePhoto: { en: 'Take Photo', kn: 'ಫೋಟೋ ತೆಗೆಯಿರಿ' },
  retakePhoto: { en: 'Retake Photo', kn: 'ಮತ್ತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ' },
  describeIssue: { en: 'Describe the issue', kn: 'ಸಮಸ್ಯೆ ವಿವರಿಸಿ' },
  gpsAttached: {
    en: 'GPS location will be attached automatically',
    kn: 'GPS ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಲಗತ್ತಿಸಲಾಗುತ್ತದೆ',
  },
  submit: { en: 'Submit Report to Panchayat', kn: 'ಪಂಚಾಯತಿಗೆ ಸಲ್ಲಿಸಿ' },
  submitted: {
    en: '✅ Report submitted!',
    kn: '✅ ಪಂಚಾಯತಿಗೆ ವರದಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!',
  },
  wasteTitle: {
    en: 'Waste Separation Guide',
    kn: 'ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ ಮಾರ್ಗದರ್ಶಿ',
  },
  dryWaste: { en: '🟡 DRY WASTE', kn: '🟡 ಒಣ ತ್ಯಾಜ್ಯ' },
  dryItems: {
    en: '• Paper\n• Plastic bottles\n• Glass & Metal\n• Cloth',
    kn: '• ಕಾಗದ\n• ಪ್ಲಾಸ್ಟಿಕ್ ಬಾಟಲಿ\n• ಗಾಜು ಮತ್ತು ಲೋಹ\n• ಬಟ್ಟೆ',
  },
  wetWaste: { en: '🟢 WET WASTE', kn: '🟢 ಹಸಿ ತ್ಯಾಜ್ಯ' },
  wetItems: {
    en: '• Food scraps\n• Vegetable peels\n• Leaves\n• Cooked food',
    kn: '• ಆಹಾರ ತ್ಯಾಜ್ಯ\n• ತರಕಾರಿ ಸಿಪ್ಪೆ\n• ಎಲೆಗಳು\n• ಬೇಯಿಸಿದ ಆಹಾರ',
  },
  tip: {
    en: '💡 TIP: Keep TWO bins at home!',
    kn: '💡 ಸಲಹೆ: ಮನೆಯಲ್ಲಿ ಎರಡು ಡಬ್ಬಿ ಇಡಿ!',
  },
  adminPanel: { en: 'Admin Panel', kn: 'ಆಡಳಿತ ಫಲಕ' },
  reports: { en: 'Reports', kn: 'ವರದಿಗಳು' },
  tractor: { en: 'Tractor', kn: 'ಟ್ರ್ಯಾಕ್ಟರ್' },
  blackspot: { en: 'Blackspot', kn: 'ಕಪ್ಪು ಚುಕ್ಕೆ' },
} as const;
