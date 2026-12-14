import {
  acceptInviteSchema,
  albumFormSchema,
  createCoupleSchema,
  memoryFormSchema,
  signInSchema,
  signUpSchema,
  specialDateFormSchema,
} from '@/lib/schemas';

describe('Zod form schemas', () => {
  it('validates signInSchema', () => {
    expect(
      signInSchema.safeParse({
        email: 'a@b.com',
        password: 'password123',
        rememberMe: true,
      }).success,
    ).toBe(true);

    expect(
      signInSchema.safeParse({
        email: 'not-an-email',
        password: '123',
        rememberMe: false,
      }).success,
    ).toBe(false);
  });

  it('validates signUpSchema password confirmation', () => {
    expect(
      signUpSchema.safeParse({
        displayName: 'Asyiraaf',
        email: 'a@b.com',
        password: 'password123',
        confirmPassword: 'different',
        rememberMe: true,
      }).success,
    ).toBe(false);
  });

  it('validates couple, invite, memory, album, and special date schemas', () => {
    expect(
      createCoupleSchema.safeParse({
        name: 'Our Little World',
        relationshipStartDate: '2024-02-14',
      }).success,
    ).toBe(true);

    expect(
      acceptInviteSchema.safeParse({ token: 'abc12345' }).success,
    ).toBe(true);

    expect(
      memoryFormSchema.safeParse({
        title: 'Coffee Walk',
        description: '',
        memoryDate: '2026-12-15',
      }).success,
    ).toBe(true);

    expect(
      albumFormSchema.safeParse({ title: 'Trips', description: '' }).success,
    ).toBe(true);

    expect(
      specialDateFormSchema.safeParse({
        title: 'Anniversary',
        eventDate: '2024-02-14',
        repeatYearly: true,
      }).success,
    ).toBe(true);
  });
});
