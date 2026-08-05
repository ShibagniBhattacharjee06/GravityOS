import { AuthService } from '../services/auth.service.js';
import { RegisterUserSchema, LoginUserSchema } from '../schemas/auth.schema.js';
import { UserRecord } from '../types/auth.js';

// Mock User Record
const mockUserRecord: UserRecord = {
  id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  email: 'test.engineer@gravityos.space',
  password_hash: '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW',
  full_name: 'Dr. Eleanor Vance',
  organization: 'Ares Institute',
  role: 'ENGINEER',
  google_id: null,
  created_at: new Date(),
  updated_at: new Date(),
};

describe('Authentication Module Unit Tests', () => {
  test('RegisterUserSchema validates valid registration payload', () => {
    const payload = {
      email: 'engineer@nasa.gov',
      password: 'SecurePassword123',
      fullName: 'Dr. Sarah Connor',
      organization: 'NASA BioAstronautics',
      role: 'ENGINEER',
    };

    const parsed = RegisterUserSchema.parse(payload);
    expect(parsed.email).toBe('engineer@nasa.gov');
    expect(parsed.role).toBe('ENGINEER');
  });

  test('RegisterUserSchema rejects weak password', () => {
    const payload = {
      email: 'engineer@nasa.gov',
      password: 'weak',
      fullName: 'Dr. Sarah Connor',
    };

    expect(() => RegisterUserSchema.parse(payload)).toThrow();
  });

  test('AuthService.generateTokens returns valid access & refresh token pair', () => {
    const tokens = AuthService.generateTokens(mockUserRecord);

    expect(tokens).toHaveProperty('accessToken');
    expect(tokens).toHaveProperty('refreshToken');
    expect(typeof tokens.accessToken).toBe('string');
    expect(typeof tokens.refreshToken).toBe('string');
    expect(tokens.expiresIn).toBe(900);
  });

  test('AuthService.formatUserProfile strips sensitive password hash', () => {
    const profile = AuthService.formatUserProfile(mockUserRecord);

    expect(profile.id).toBe(mockUserRecord.id);
    expect(profile.email).toBe(mockUserRecord.email);
    expect(profile.fullName).toBe(mockUserRecord.full_name);
    expect(profile).not.toHaveProperty('password_hash');
    expect(profile).not.toHaveProperty('passwordHash');
  });
});
