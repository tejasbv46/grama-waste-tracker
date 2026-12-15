import { CollectionStatus, Language, UserRole } from '@/types/domain';

export const strings = {
  appName: { en: 'Grama Waste Tracker', kn: 'ಗ್ರಾಮ ತ್ಯಾಜ್ಯ ಟ್ರ್ಯಾಕರ್' },
  appSubtitle: {
    en: 'Village Waste Collection & Sanitation Operations',
    kn: 'ಗ್ರಾಮ ತ್ಯಾಜ್ಯ ಸಂಗ್ರಹಣೆ ಮತ್ತು ನೈರ್ಮಲ್ಯ ನಿರ್ವಹಣೆ',
  },
  tabs: {
    dashboard: { en: 'Dashboard', kn: 'ಮುಖಪುಟ' },
    map: { en: 'Live Map', kn: 'ನೇರ ನಕ್ಷೆ' },
    collections: { en: 'Tasks', kn: 'ಕಾರ್ಯಗಳು' },
    report: { en: 'Report', kn: 'ವರದಿ' },
    guide: { en: 'Guide', kn: 'ಮಾರ್ಗದರ್ಶಿ' },
    profile: { en: 'Profile', kn: 'ಪ್ರೊಫೈಲ್' },
  },
  headers: {
    taskDetails: { en: 'Task Details', kn: 'ಕಾರ್ಯದ ವಿವರಗಳು' },
    wasteGuide: { en: 'Waste Separation Guide', kn: 'ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ ಮಾರ್ಗದರ್ಶಿ' },
  },
  auth: {
    signIn: { en: 'Sign In', kn: 'ಲಾಗಿನ್ ಆಗಿ' },
    signUp: { en: 'Create Account', kn: 'ಖಾತೆ ರಚಿಸಿ' },
    resetPassword: { en: 'Reset Password', kn: 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ' },
    forgotPassword: { en: 'Forgot password?', kn: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ?' },
    email: { en: 'Email address', kn: 'ಇಮೇಲ್ ವಿಳಾಸ' },
    emailPlaceholder: { en: 'name@village.in', kn: 'name@village.in' },
    password: { en: 'Password', kn: 'ಪಾಸ್‌ವರ್ಡ್' },
    fullName: { en: 'Full name', kn: 'ಪೂರ್ಣ ಹೆಸರು' },
    fullNamePlaceholder: { en: 'Ramesh Gowda', kn: 'ರಮೇಶ್ ಗೌಡ' },
    phoneOptional: { en: 'Phone number (optional)', kn: 'ಫೋನ್ ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ)' },
    citizenRegistrationNotice: {
      en: 'New accounts are created as Citizen accounts. Collection Worker and Panchayat Admin roles are assigned by an administrator.',
      kn: 'ಹೊಸ ಖಾತೆಗಳನ್ನು ನಾಗರಿಕ ಖಾತೆಗಳಾಗಿ ರಚಿಸಲಾಗುತ್ತದೆ. ಕಾರ್ಯಕರ್ತ ಮತ್ತು ಆಡಳಿತ ಪಾತ್ರಗಳನ್ನು ಪಂಚಾಯಿತಿ ಆಡಳಿತದಿಂದ ಮಾತ್ರ ನೀಡಲಾಗುತ್ತದೆ.',
    },
    noAccount: { en: 'New to Grama Waste Tracker?', kn: 'ಹೊಸ ಬಳಕೆದಾರರೇ?' },
    haveAccount: { en: 'Already have an account?', kn: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?' },
    backToLogin: { en: 'Back to Sign In', kn: 'ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ' },
    resetSent: {
      en: 'Password reset link sent. Check your inbox.',
      kn: 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಇನ್‌ಬಾಕ್ಸ್ ಪರಿಶೀಲಿಸಿ.',
    },
    logout: { en: 'Sign Out', kn: 'ಲಾಗ್ ಔಟ್' },
    firebaseMissingTitle: {
      en: 'Firebase Configuration Incomplete',
      kn: 'ಫೈರ್‌ಬೇಸ್ ಕಾನ್ಫಿಗರೇಶನ್ ಅಪೂರ್ಣವಾಗಿದೆ',
    },
    firebaseMissingBodyPrefix: {
      en: 'Copy .env.example to .env and configure all required Firebase variables before signing in. Missing:',
      kn: 'ಲಾಗಿನ್ ಆಗುವ ಮೊದಲು .env ಫೈಲ್‌ನಲ್ಲಿ ಎಲ್ಲಾ ಅಗತ್ಯ ಫೈರ್‌ಬೇಸ್ ಮೌಲ್ಯಗಳನ್ನು ಸೇರಿಸಿ. ಬಾಕಿ ಇರುವವು:',
    },
    profileLoadFailedTitle: {
      en: 'Unable to Load Account Profile',
      kn: 'ಖಾತೆ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    },
    profileLoadFailedBody: {
      en: 'We could not verify your account role from Firebase. For security, access is paused until your profile loads.',
      kn: 'ಫೈರ್‌ಬೇಸ್‌ನಿಂದ ನಿಮ್ಮ ಖಾತೆಯ ಪಾತ್ರವನ್ನು ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಭದ್ರತೆಗಾಗಿ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಆಗುವವರೆಗೆ ಪ್ರವೇಶವನ್ನು ತಡೆಹಿಡಿಯಲಾಗಿದೆ.',
    },
    signInRequired: {
      en: 'Sign in required.',
      kn: 'ಲಾಗಿನ್ ಅಗತ್ಯವಿದೆ.',
    },
  },
  validation: {
    invalidEmail: { en: 'Enter a valid email address', kn: 'ಮಾನ್ಯವಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ' },
    passwordMin: {
      en: 'Password must be at least 6 characters',
      kn: 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು',
    },
    nameRequired: { en: 'Enter your full name', kn: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ' },
    nameTooLong: { en: 'Name is too long', kn: 'ಹೆಸರು ತುಂಬಾ ಉದ್ದವಾಗಿದೆ' },
    phoneTooLong: { en: 'Phone number is too long', kn: 'ಫೋನ್ ಸಂಖ್ಯೆ ತುಂಬಾ ಉದ್ದವಾಗಿದೆ' },
    reportDescMin: {
      en: 'Describe the waste issue (at least 5 characters)',
      kn: 'ತ್ಯಾಜ್ಯ ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ (ಕನಿಷ್ಠ 5 ಅಕ್ಷರಗಳು)',
    },
    reportDescMax: {
      en: 'Description must be under 500 characters',
      kn: 'ವಿವರಣೆ 500 ಅಕ್ಷರಗಳ ಒಳಗಿರಬೇಕು',
    },
    taskTitleMin: {
      en: 'Enter a task title (at least 3 characters)',
      kn: 'ಕಾರ್ಯದ ಶೀರ್ಷಿಕೆಯನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳು)',
    },
    taskTitleMax: { en: 'Title is too long', kn: 'ಶೀರ್ಷಿಕೆ ತುಂಬಾ ಉದ್ದವಾಗಿದೆ' },
    wardMin: {
      en: 'Enter a ward, street, or village area',
      kn: 'ವಾರ್ಡ್, ಬೀದಿ ಅಥವಾ ಗ್ರಾಮದ ಪ್ರದೇಶವನ್ನು ನಮೂದಿಸಿ',
    },
    wardMax: { en: 'Area name is too long', kn: 'ಪ್ರದೇಶದ ಹೆಸರು ತುಂಬಾ ಉದ್ದವಾಗಿದೆ' },
    taskDescMin: {
      en: 'Add brief collection instructions (at least 5 characters)',
      kn: 'ಸಂಗ್ರಹಣೆ ಸೂಚನೆಗಳನ್ನು ಸೇರಿಸಿ (ಕನಿಷ್ಠ 5 ಅಕ್ಷರಗಳು)',
    },
    taskDescMax: {
      en: 'Notes must be under 600 characters',
      kn: 'ಟಿಪ್ಪಣಿಗಳು 600 ಅಕ್ಷರಗಳ ಒಳಗಿರಬೇಕು',
    },
  },
  firebaseErrors: {
    notConfigured: {
      en: 'Firebase is not fully configured. Check your .env file.',
      kn: 'ಫೈರ್‌ಬೇಸ್ ಸಂಪೂರ್ಣವಾಗಿ ಕಾನ್ಫಿಗರ್ ಆಗಿಲ್ಲ. ನಿಮ್ಮ .env ಫೈಲ್ ಪರಿಶೀಲಿಸಿ.',
    },
    invalidCredential: {
      en: 'Invalid email or password. Please check your credentials and try again.',
      kn: 'ತಪ್ಪಾದ ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    },
    emailInUse: {
      en: 'An account with this email already exists.',
      kn: 'ಈ ಇಮೇಲ್ ವಿಳಾಸದೊಂದಿಗೆ ಖಾತೆ ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ.',
    },
    weakPassword: {
      en: 'Password is too weak. Use at least 6 characters.',
      kn: 'ಪಾಸ್‌ವರ್ಡ್ ತುಂಬಾ ದುರ್ಬಲವಾಗಿದೆ. ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳನ್ನು ಬಳಸಿ.',
    },
    networkFailed: {
      en: 'Network error. Please check your internet connection.',
      kn: 'ನೆಟ್‌ವರ್ಕ್ ದೋಷ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    },
    tooManyRequests: {
      en: 'Too many attempts. Please wait a moment before trying again.',
      kn: 'ಹಲವು ಪ್ರಯತ್ನಗಳಾಗಿವೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    },
    permissionDenied: {
      en: 'Permission denied by Firebase security rules for your account role.',
      kn: 'ನಿಮ್ಮ ಖಾತೆಯ ಪಾತ್ರಕ್ಕೆ ಫೈರ್‌ಬೇಸ್ ಭದ್ರತಾ ನಿಯಮಗಳಿಂದ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ.',
    },
    userDisabled: {
      en: 'This account has been disabled. Contact your Panchayat administrator.',
      kn: 'ಈ ಖಾತೆಯನ್ನು ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ. ಪಂಚಾಯಿತಿ ಆಡಳಿತವನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    },
  },
  roles: {
    citizen: { en: 'Citizen', kn: 'ನಾಗರಿಕ' },
    worker: { en: 'Collection Worker', kn: 'ಸಂಗ್ರಹಣೆ ಕಾರ್ಯಕರ್ತ' },
    admin: { en: 'Panchayat Admin', kn: 'ಪಂಚಾಯಿತಿ ಆಡಳಿತ' },
  } as Record<UserRole, Record<Language, string>>,
  statuses: {
    PENDING: { en: 'Pending', kn: 'ಬಾಕಿ ಇದೆ' },
    ASSIGNED: { en: 'Assigned', kn: 'ನಿಯೋಜಿಸಲಾಗಿದೆ' },
    IN_PROGRESS: { en: 'In Progress', kn: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ' },
    COMPLETED: { en: 'Completed', kn: 'ಪೂರ್ಣಗೊಂಡಿದೆ' },
  } as Record<CollectionStatus, Record<Language, string>>,
  dashboard: {
    greeting: { en: 'Operations Overview', kn: 'ಕಾರ್ಯಾಚರಣೆ ಅವಲೋಕನ' },
    realtimeSync: { en: 'Realtime Sync', kn: 'ನೇರ ಡೇಟಾ ಸಿಂಕ್' },
    todayProgress: { en: "Today's Collection Progress", kn: 'ಇಂದಿನ ಸಂಗ್ರಹಣೆ ಪ್ರಗತಿ' },
    completed: { en: 'Completed', kn: 'ಪೂರ್ಣಗೊಂಡಿದೆ' },
    pending: { en: 'Pending', kn: 'ಬಾಕಿ ಇದೆ' },
    inProgress: { en: 'In Progress', kn: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ' },
    workers: { en: 'Registered Workers', kn: 'ನೋಂದಾಯಿತ ಕಾರ್ಯಕರ್ತರು' },
    openBlackspots: { en: 'Open Blackspots', kn: 'ತೆರೆದ ಕಪ್ಪು ಚುಕ್ಕೆಗಳು' },
    recentActivity: { en: 'Recent Collection Activity', kn: 'ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ' },
    noActivityTitle: { en: 'No collection records yet', kn: 'ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆಗಳಿಲ್ಲ' },
    noActivityBody: {
      en: 'Live metrics and activity appear here automatically once tasks or blackspot reports exist in Firebase.',
      kn: 'ಫೈರ್‌ಬೇಸ್‌ನಲ್ಲಿ ಕಾರ್ಯಗಳು ಅಥವಾ ಕಪ್ಪು ಚುಕ್ಕೆ ವರದಿಗಳು ಸೇರಿದ ತಕ್ಷಣ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    },
    tractorStatusActive: {
      en: 'Collection tractor is active on route',
      kn: 'ತ್ಯಾಜ್ಯ ಸಂಗ್ರಹಣೆ ಟ್ರ್ಯಾಕ್ಟರ್ ಮಾರ್ಗದಲ್ಲಿದೆ',
    },
    tractorStatusIdle: {
      en: 'Waiting for live tractor telemetry',
      kn: 'ಟ್ರ್ಯಾಕ್ಟರ್ ಸ್ಥಳದ ಮಾಹಿತಿಗಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ',
    },
  },
  map: {
    tractorTitle: { en: 'Kachara Gaadi', kn: 'ಕಸದ ಗಾಡಿ (ಟ್ರ್ಯಾಕ್ಟರ್)' },
    tractorSubtitle: { en: 'Waste Collection Tractor', kn: 'ತ್ಯಾಜ್ಯ ಸಂಗ್ರಹಣೆ ಟ್ರ್ಯಾಕ್ಟರ್' },
    blackspotLabel: { en: 'Blackspot Report', kn: 'ಕಪ್ಪು ಚುಕ್ಕೆ ವರದಿ' },
    taskLabel: { en: 'Collection Task', kn: 'ಸಂಗ್ರಹಣೆ ಕಾರ್ಯ' },
    legendTractor: { en: 'Tractor', kn: 'ಟ್ರ್ಯಾಕ್ಟರ್' },
    legendBlackspot: { en: 'Blackspot', kn: 'ಕಪ್ಪು ಚುಕ್ಕೆ' },
    legendTask: { en: 'Task', kn: 'ಕಾರ್ಯ' },
    loadingTiles: { en: 'Loading map tiles...', kn: 'ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ...' },
    tileLoadErrorTitle: { en: 'Map Tiles Unavailable', kn: 'ನಕ್ಷೆ ಲೋಡ್ ಆಗಲಿಲ್ಲ' },
    tileLoadErrorBody: {
      en: 'Could not load OpenFreeMap vector tiles. Check your internet connection and retry.',
      kn: 'OpenFreeMap ನಕ್ಷೆ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ.',
    },
    centerOnMe: { en: 'My Location', kn: 'ನನ್ನ ಸ್ಥಳ' },
    centerOnTractor: { en: 'Tractor', kn: 'ಟ್ರ್ಯಾಕ್ಟರ್' },
    locationDenied: {
      en: 'Location permission is off. Enable location in device settings to view your position.',
      kn: 'ಸ್ಥಳ ಅನುಮತಿ ಆಫ್ ಆಗಿದೆ. ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ನೋಡಲು ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ.',
    },
    attribution: {
      en: 'Map data © OpenStreetMap contributors · Tiles by OpenFreeMap',
      kn: 'ನಕ್ಷೆ © OpenStreetMap · OpenFreeMap',
    },
    noMarkersHint: {
      en: 'No verified markers in Firebase yet. Reports and tasks with GPS coordinates will appear on this map.',
      kn: 'ಇನ್ನೂ GPS ದಾಖಲೆಗಳಿಲ್ಲ. ವರದಿಗಳು ಮತ್ತು ಕಾರ್ಯಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    },
  },
  collections: {
    title: { en: 'Waste Collections', kn: 'ತ್ಯಾಜ್ಯ ಸಂಗ್ರಹಣೆ ಕಾರ್ಯಗಳು' },
    all: { en: 'All', kn: 'ಎಲ್ಲಾ' },
    createTask: { en: 'New Task', kn: 'ಹೊಸ ಕಾರ್ಯ' },
    taskTitle: { en: 'Task title', kn: 'ಕಾರ್ಯದ ಶೀರ್ಷಿಕೆ' },
    taskTitlePlaceholder: { en: 'Ward 3 Morning Collection', kn: 'ವಾರ್ಡ್ 3 ಬೆಳಗಿನ ಸಂಗ್ರಹಣೆ' },
    wardOrArea: { en: 'Ward or Street', kn: 'ವಾರ್ಡ್ ಅಥವಾ ಬೀದಿ' },
    wardPlaceholder: { en: 'Ward 3 · Temple Street', kn: 'ವಾರ್ಡ್ 3 · ದೇವಸ್ಥಾನದ ಬೀದಿ' },
    description: { en: 'Task notes', kn: 'ಕಾರ್ಯದ ವಿವರ' },
    descriptionPlaceholder: {
      en: 'Collect segregated dry and wet bins',
      kn: 'ವಿಂಗಡಿಸಿದ ಒಣ ಮತ್ತು ಹಸಿ ತ್ಯಾಜ್ಯ ಡಬ್ಬಿಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ',
    },
    assignWorker: { en: 'Assign Worker', kn: 'ಕಾರ್ಯಕರ್ತರನ್ನು ನಿಯೋಜಿಸಿ' },
    unassigned: { en: 'Unassigned', kn: 'ನಿಯೋಜಿಸಲಾಗಿಲ್ಲ' },
    noWorkersRegistered: {
      en: 'No worker accounts registered yet.',
      kn: 'ಇನ್ನೂ ಯಾವುದೇ ಕಾರ್ಯಕರ್ತರ ಖಾತೆ ನೋಂದಾಯಿಸಲ್ಪಟ್ಟಿಲ್ಲ.',
    },
    updateStatus: { en: 'Update Status', kn: 'ಸ್ಥಿತಿ ನವೀಕರಿಸಿ' },
    workerAssignedOnlyHint: {
      en: 'Only the worker assigned to this task or an Admin can update its status.',
      kn: 'ಈ ಕಾರ್ಯಕ್ಕೆ ನಿಯೋಜಿತರಾದ ಕಾರ್ಯಕರ್ತರು ಅಥವಾ ಆಡಳಿತ ಮಾತ್ರ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಬಹುದು.',
    },
    attachCurrentGps: { en: 'Attach current GPS location', kn: 'ಪ್ರಸ್ತುತ GPS ಸ್ಥಳ ಲಗತ್ತಿಸಿ' },
    gpsLabel: { en: 'GPS Location', kn: 'GPS ಸ್ಥಳ' },
    updatedLabel: { en: 'Updated', kn: 'ನವೀಕರಿಸಲಾಗಿದೆ' },
    evidencePhotoLabel: { en: 'Reported Photo Evidence', kn: 'ವರದಿ ಮಾಡಿದ ಫೋಟೋ ಪುರಾವೆ' },
    emptyTitle: { en: 'No collection tasks found', kn: 'ಯಾವುದೇ ಕಾರ್ಯಗಳು ಕಂಡುಬಂದಿಲ್ಲ' },
    emptyBody: {
      en: 'Tasks created by Panchayat administrators or converted from blackspot reports appear here.',
      kn: 'ಪಂಚಾಯಿತಿ ಆಡಳಿತ ರಚಿಸಿದ ಕಾರ್ಯಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    },
    openBlackspotsSection: {
      en: 'Reported Blackspots Ready for Action',
      kn: 'ಕ್ರಮಕ್ಕೆ ಸಿದ್ಧವಿರುವ ಕಪ್ಪು ಚುಕ್ಕೆಗಳು',
    },
    convertToTask: { en: 'Create Task from Report', kn: 'ವರದಿಯಿಂದ ಕಾರ್ಯ ರಚಿಸಿ' },
    notFound: { en: 'Collection task not found.', kn: 'ಕಾರ್ಯ ಕಂಡುಬಂದಿಲ್ಲ.' },
  },
  report: {
    title: { en: 'Report Blackspot', kn: 'ಕಪ್ಪು ಚುಕ್ಕೆ ವರದಿ ಮಾಡಿ' },
    subtitle: {
      en: 'Capture photo evidence and attach your verified device GPS location for Panchayat action.',
      kn: 'ಫೋಟೋ ಮತ್ತು ನಿಮ್ಮ ನಿಜವಾದ GPS ಸ್ಥಳದೊಂದಿಗೆ ಪಂಚಾಯತಿಗೆ ವರದಿ ಸಲ್ಲಿಸಿ.',
    },
    takePhoto: { en: 'Take Photo', kn: 'ಫೋಟೋ ತೆಗೆಯಿರಿ' },
    choosePhoto: { en: 'Gallery', kn: 'ಗ್ಯಾಲರಿ' },
    retakePhoto: { en: 'Change Photo', kn: 'ಫೋಟೋ ಬದಲಾಯಿಸಿ' },
    describeIssue: { en: 'Describe the waste issue', kn: 'ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ' },
    describePlaceholder: {
      en: 'Example: Overflowing garbage pile near Main Cross temple road',
      kn: 'ಉದಾಹರಣೆ: ಮುಖ್ಯ ರಸ್ತೆಯ ಬಳಿ ಕಸ ಸಂಗ್ರಹವಾಗಿದೆ',
    },
    gpsCaptureTitle: { en: 'Device GPS Location', kn: 'ಸಾಧನದ GPS ಸ್ಥಳ' },
    captureGpsButton: { en: 'Capture GPS', kn: 'GPS ಪಡೆಯಿರಿ' },
    gpsPending: {
      en: 'Tap Capture GPS to attach verified coordinates before submitting.',
      kn: 'ಸಲ್ಲಿಸುವ ಮೊದಲು ನಿಖರ GPS ಸ್ಥಳವನ್ನು ಪಡೆಯಿರಿ.',
    },
    gpsRequiredError: {
      en: 'Verified device GPS coordinates are required before submitting a blackspot report.',
      kn: 'ಕಪ್ಪು ಚುಕ್ಕೆ ವರದಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ನಿಖರ GPS ಸ್ಥಳ ಅಗತ್ಯವಿದೆ.',
    },
    gpsPermissionDeniedError: {
      en: 'Foreground location permission was denied.',
      kn: 'ಸ್ಥಳ ಅನುಮತಿಯನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ.',
    },
    gpsFetchError: {
      en: 'Unable to fetch current GPS coordinates.',
      kn: 'ಪ್ರಸ್ತುತ GPS ಸ್ಥಳವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    },
    cameraPermissionError: {
      en: 'Camera permission is required to capture blackspot evidence.',
      kn: 'ಫೋಟೋ ತೆಗೆಯಲು ಕ್ಯಾಮೆರಾ ಅನುಮತಿ ಅಗತ್ಯವಿದೆ.',
    },
    galleryPermissionError: {
      en: 'Photo library permission is required to attach an existing photo.',
      kn: 'ಗ್ಯಾಲರಿಯಿಂದ ಫೋಟೋ ಆಯ್ಕೆ ಮಾಡಲು ಅನುಮತಿ ಅಗತ್ಯವಿದೆ.',
    },
    submit: { en: 'Submit Report to Panchayat', kn: 'ಪಂಚಾಯತಿಗೆ ವರದಿ ಸಲ್ಲಿಸಿ' },
    submitting: { en: 'Submitting...', kn: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...' },
    submittedSuccess: {
      en: 'Report submitted to Panchayat with verified GPS coordinates.',
      kn: 'ನಿಖರ GPS ಸ್ಥಳದೊಂದಿಗೆ ಪಂಚಾಯತಿಗೆ ವರದಿ ಸಲ್ಲಿಸಲಾಗಿದೆ.',
    },
  },
  guide: {
    title: { en: 'Waste Separation Guide', kn: 'ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ ಮಾರ್ಗದರ್ಶಿ' },
    subtitle: {
      en: 'Segregate household waste at source so collection workers can process dry and wet streams cleanly.',
      kn: 'ಮನೆಯಲ್ಲಿಯೇ ಒಣ ಮತ್ತು ಹಸಿ ತ್ಯಾಜ್ಯವನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ ವಿಂಗಡಿಸಿ.',
    },
    dryTitle: { en: 'Dry Waste (Recyclable)', kn: 'ಒಣ ತ್ಯಾಜ್ಯ (ಮರುಬಳಕೆ)' },
    dryItems: {
      en: ['Paper, cardboard, and newspapers', 'Clean plastic bottles and covers', 'Glass jars and metal tins', 'Old cloth and rubber items'],
      kn: ['ಕಾಗದ, ರಟ್ಟಿನ ಪೆಟ್ಟಿಗೆ ಮತ್ತು ಪತ್ರಿಕೆಗಳು', 'ಪ್ಲಾಸ್ಟಿಕ್ ಬಾಟಲಿ ಮತ್ತು ಕವರ್‌ಗಳು', 'ಗಾಜು ಮತ್ತು ಲೋಹದ ಡಬ್ಬಿಗಳು', 'ಹಳೆಯ ಬಟ್ಟೆ ಮತ್ತು ರಬ್ಬರ್'],
    },
    wetTitle: { en: 'Wet Waste (Compostable)', kn: 'ಹಸಿ ತ್ಯಾಜ್ಯ (ಗೊಬ್ಬರ)' },
    wetItems: {
      en: ['Food scraps and leftovers', 'Fruit and vegetable peels', 'Garden leaves and flowers', 'Cooked food and tea grounds'],
      kn: ['ಆಹಾರ ತ್ಯಾಜ್ಯ ಮತ್ತು ಉಳಿದ ಅನ್ನ', 'ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿ ಸಿಪ್ಪೆಗಳು', 'ತೋಟದ ಎಲೆಗಳು ಮತ್ತು ಹೂವುಗಳು', 'ಬೇಯಿಸಿದ ಆಹಾರ ಮತ್ತು ಚಹಾ ಪುಡಿ'],
    },
    tipTitle: { en: 'Village Best Practice', kn: 'ಗ್ರಾಮ ನೈರ್ಮಲ್ಯ ಸಲಹೆ' },
    tipBody: {
      en: 'Keep two covered bins at home—one for dry waste and one for wet waste—and hand them over separately when the Kachara Gaadi arrives.',
      kn: 'ಮನೆಯಲ್ಲಿ ಎರಡು ಮುಚ್ಚಿದ ಡಬ್ಬಿಗಳನ್ನು ಇಡಿ—ಒಂದು ಒಣ ತ್ಯಾಜ್ಯಕ್ಕೆ, ಒಂದು ಹಸಿ ತ್ಯಾಜ್ಯಕ್ಕೆ—ಮತ್ತು ಕಸದ ಗಾಡಿ ಬಂದಾಗ ಪ್ರತ್ಯೇಕವಾಗಿ ನೀಡಿ.',
    },
  },
  profile: {
    title: { en: 'Profile & Settings', kn: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು' },
    accountSection: { en: 'Account', kn: 'ಖಾತೆ' },
    preferencesSection: { en: 'Preferences', kn: 'ಆದ್ಯತೆಗಳು' },
    permissionsSection: { en: 'Device Permissions', kn: 'ಸಾಧನದ ಅನುಮತಿಗಳು' },
    language: { en: 'Language', kn: 'ಭಾಷೆ' },
    theme: { en: 'Appearance', kn: 'ಥೀಮ್' },
    themeSystem: { en: 'System', kn: 'ಸಿಸ್ಟಮ್' },
    themeLight: { en: 'Light', kn: 'ಬೆಳಕು' },
    themeDark: { en: 'Dark', kn: 'ಕತ್ತಲೆ' },
    locationPermission: { en: 'Foreground Location (GPS)', kn: 'ಸ್ಥಳ ಅನುಮತಿ (GPS)' },
    cameraPermission: { en: 'Camera Access', kn: 'ಕ್ಯಾಮೆರಾ ಅನುಮತಿ' },
    openSettings: { en: 'Open Settings', kn: 'ಸೆಟ್ಟಿಂಗ್ ತೆರೆಯಿರಿ' },
    granted: { en: 'Allowed', kn: 'ಅನುಮತಿಸಲಾಗಿದೆ' },
    denied: { en: 'Denied', kn: 'ನಿರಾಕರಿಸಲಾಗಿದೆ' },
    undetermined: { en: 'Not requested', kn: 'ಕೇಳಲಾಗಿಲ್ಲ' },
  },
  common: {
    loading: { en: 'Loading...', kn: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...' },
    retry: { en: 'Retry', kn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' },
    cancel: { en: 'Cancel', kn: 'ರದ್ದುಮಾಡಿ' },
    save: { en: 'Save', kn: 'ಉಳಿಸಿ' },
    close: { en: 'Close', kn: 'ಮುಚ್ಚಿ' },
    errorGeneric: {
      en: 'Something went wrong. Please try again.',
      kn: 'ಏನೋ ದೋಷ ಸಂಭವಿಸಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    },
  },
} as const;

export function t<T extends Record<Language, string>>(entry: T, lang: Language): string {
  return entry[lang];
}
