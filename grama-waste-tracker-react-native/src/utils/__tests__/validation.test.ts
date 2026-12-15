import {
  blackspotReportSchema,
  canTransitionCollectionStatus,
  createCollectionFormSchema,
  createLoginSchema,
  forgotPasswordSchema,
  getAllowedNextStatuses,
  getAllowedNextStatusesForUser,
  loginSchema,
  registerSchema,
} from '@/utils/validation';

describe('validation schemas', () => {
  it('validates login credentials and supports Kannada validation errors', () => {
    expect(
      loginSchema.safeParse({ email: 'worker@village.in', password: 'password123' }).success
    ).toBe(true);

    const knResult = createLoginSchema('kn').safeParse({ email: 'bad-email', password: '123' });
    expect(knResult.success).toBe(false);
    if (!knResult.success) {
      expect(knResult.error.issues[0].message).toContain('ಇಮೇಲ್');
    }
  });

  it('validates citizen-only public registration without accepting role escalation', () => {
    const valid = registerSchema.safeParse({
      displayName: 'Ramesh Kumar',
      email: 'ramesh@grama.in',
      password: 'strongPassword',
      phone: '+91 9876543210',
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect('role' in valid.data).toBe(false);
    }

    const withInjectedRole = registerSchema.safeParse({
      displayName: 'Ramesh Kumar',
      email: 'ramesh@grama.in',
      password: 'strongPassword',
      role: 'admin',
    });
    expect(withInjectedRole.success).toBe(true);
    if (withInjectedRole.success) {
      // Zod strips unknown keys by default so injected role is never passed through
      expect('role' in withInjectedRole.data).toBe(false);
    }
  });

  it('validates password reset emails', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'admin@grama.in' }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: '' }).success).toBe(false);
  });

  it('validates blackspot report descriptions', () => {
    expect(
      blackspotReportSchema.safeParse({ description: 'Garbage dumped behind primary school' }).success
    ).toBe(true);
    expect(blackspotReportSchema.safeParse({ description: 'abc' }).success).toBe(false);
  });

  it('validates collection task creation inputs', () => {
    expect(
      createCollectionFormSchema.safeParse({
        title: 'Ward 2 Morning Sweep',
        wardOrArea: 'Ward 2 Main Road',
        description: 'Collect segregated wet and dry waste bins along main cross.',
      }).success
    ).toBe(true);

    expect(
      createCollectionFormSchema.safeParse({
        title: 'Hi',
        wardOrArea: 'W',
        description: 'No',
      }).success
    ).toBe(false);
  });
});

describe('role-based collection status transitions', () => {
  it('blocks citizens from modifying task statuses', () => {
    expect(getAllowedNextStatuses('PENDING', 'citizen')).toEqual([]);
    expect(canTransitionCollectionStatus('PENDING', 'IN_PROGRESS', 'citizen')).toBe(false);
  });

  it('allows workers only forward workflow transitions on their own assigned tasks', () => {
    expect(getAllowedNextStatuses('PENDING', 'worker')).toEqual(['IN_PROGRESS']);
    expect(getAllowedNextStatuses('ASSIGNED', 'worker')).toEqual(['IN_PROGRESS', 'COMPLETED']);
    expect(getAllowedNextStatuses('IN_PROGRESS', 'worker')).toEqual(['COMPLETED']);
    expect(getAllowedNextStatuses('COMPLETED', 'worker')).toEqual([]);
    expect(canTransitionCollectionStatus('IN_PROGRESS', 'PENDING', 'worker')).toBe(false);

    // Assigned worker can update
    expect(
      getAllowedNextStatusesForUser(
        { status: 'ASSIGNED', assignedWorkerUid: 'worker-1' },
        { uid: 'worker-1', role: 'worker' }
      )
    ).toEqual(['IN_PROGRESS', 'COMPLETED']);

    // Different worker or unassigned task is blocked
    expect(
      getAllowedNextStatusesForUser(
        { status: 'ASSIGNED', assignedWorkerUid: 'worker-2' },
        { uid: 'worker-1', role: 'worker' }
      )
    ).toEqual([]);
    expect(
      getAllowedNextStatusesForUser(
        { status: 'PENDING', assignedWorkerUid: undefined },
        { uid: 'worker-1', role: 'worker' }
      )
    ).toEqual([]);
  });

  it('allows admins to move any task to any other valid status', () => {
    expect(
      getAllowedNextStatusesForUser(
        { status: 'PENDING', assignedWorkerUid: undefined },
        { uid: 'admin-1', role: 'admin' }
      )
    ).toEqual(['ASSIGNED', 'IN_PROGRESS', 'COMPLETED']);
    expect(canTransitionCollectionStatus('COMPLETED', 'IN_PROGRESS', 'admin')).toBe(true);
    expect(canTransitionCollectionStatus('ASSIGNED', 'ASSIGNED', 'admin')).toBe(false);
  });
});
