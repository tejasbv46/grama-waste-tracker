import { z } from 'zod';
import { strings, t } from '@/constants/i18n';
import { CollectionStatus, CollectionTask, Language, UserProfile, UserRole } from '@/types/domain';

export function createLoginSchema(lang: Language = 'en') {
  return z.object({
    email: z.string().trim().email(t(strings.validation.invalidEmail, lang)),
    password: z.string().min(6, t(strings.validation.passwordMin, lang)),
  });
}

export const loginSchema = createLoginSchema('en');
export type LoginFormValues = z.infer<typeof loginSchema>;

export function createRegisterSchema(lang: Language = 'en') {
  return z.object({
    displayName: z
      .string()
      .trim()
      .min(2, t(strings.validation.nameRequired, lang))
      .max(80, t(strings.validation.nameTooLong, lang)),
    email: z.string().trim().email(t(strings.validation.invalidEmail, lang)),
    password: z.string().min(6, t(strings.validation.passwordMin, lang)).max(128),
    phone: z
      .string()
      .trim()
      .max(20, t(strings.validation.phoneTooLong, lang))
      .optional()
      .or(z.literal('')),
  });
}

export const registerSchema = createRegisterSchema('en');
export type RegisterFormValues = z.infer<typeof registerSchema>;

export function createForgotPasswordSchema(lang: Language = 'en') {
  return z.object({
    email: z.string().trim().email(t(strings.validation.invalidEmail, lang)),
  });
}

export const forgotPasswordSchema = createForgotPasswordSchema('en');
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export function createBlackspotReportSchema(lang: Language = 'en') {
  return z.object({
    description: z
      .string()
      .trim()
      .min(5, t(strings.validation.reportDescMin, lang))
      .max(500, t(strings.validation.reportDescMax, lang)),
  });
}

export const blackspotReportSchema = createBlackspotReportSchema('en');
export type BlackspotReportFormValues = z.infer<typeof blackspotReportSchema>;

export function createCollectionSchema(lang: Language = 'en') {
  return z.object({
    title: z
      .string()
      .trim()
      .min(3, t(strings.validation.taskTitleMin, lang))
      .max(120, t(strings.validation.taskTitleMax, lang)),
    wardOrArea: z
      .string()
      .trim()
      .min(2, t(strings.validation.wardMin, lang))
      .max(100, t(strings.validation.wardMax, lang)),
    description: z
      .string()
      .trim()
      .min(5, t(strings.validation.taskDescMin, lang))
      .max(600, t(strings.validation.taskDescMax, lang)),
  });
}

export const createCollectionFormSchema = createCollectionSchema('en');
export type CreateCollectionFormValues = z.infer<typeof createCollectionFormSchema>;

export const COLLECTION_STATUS_ORDER: CollectionStatus[] = [
  'PENDING',
  'ASSIGNED',
  'IN_PROGRESS',
  'COMPLETED',
];

export function getAllowedNextStatuses(
  current: CollectionStatus,
  role: UserRole
): CollectionStatus[] {
  if (role === 'citizen') {
    return [];
  }

  if (role === 'admin') {
    return COLLECTION_STATUS_ORDER.filter((status) => status !== current);
  }

  switch (current) {
    case 'PENDING':
      return ['IN_PROGRESS'];
    case 'ASSIGNED':
      return ['IN_PROGRESS', 'COMPLETED'];
    case 'IN_PROGRESS':
      return ['COMPLETED'];
    case 'COMPLETED':
      return [];
  }
}

export function getAllowedNextStatusesForUser(
  task: Pick<CollectionTask, 'status' | 'assignedWorkerUid'>,
  user: Pick<UserProfile, 'uid' | 'role'> | null
): CollectionStatus[] {
  if (!user || user.role === 'citizen') {
    return [];
  }

  if (user.role === 'worker' && task.assignedWorkerUid !== user.uid) {
    return [];
  }

  return getAllowedNextStatuses(task.status, user.role);
}

export function canTransitionCollectionStatus(
  current: CollectionStatus,
  next: CollectionStatus,
  role: UserRole
): boolean {
  return getAllowedNextStatuses(current, role).includes(next);
}
