/**
 * MIZAN — Authentication Architecture Automated Test Suite
 *
 * Tests compliance with the primary product rules and requirements:
 * 1. Session Persistence & Hydration (Primary Product Rule)
 * 2. Google OAuth New vs Returning User Flows
 * 3. Email Auth Email-First & Account Status Branching
 * 4. Error Isolation (Feature errors do NOT invalidate session)
 */

import { useAuthStore } from '../stores/auth.store';
import {
  resolveGoogleFirstName,
  resolveGoogleFullName,
} from '../services/auth.supabase.service';

describe('MIZAN Authentication Architecture Tests', () => {

  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  // ── 1. SESSION PERSISTENCE & HYDRATION RULES ─────────────────────────────
  describe('1. Session Persistence & Hydration Rules', () => {
    test('Valid persisted session sets status to AUTHENTICATED when onboarding is complete', () => {
      const mockSession = {
        access_token: 'valid_access_token',
        user: { id: 'usr_123', email: 'test@mizan.app', user_metadata: {} },
      } as any;

      const mockProfile = {
        id: 'usr_123',
        email: 'test@mizan.app',
        firstName: 'Tariq',
        surname: 'Ziyad',
        displayName: 'Tariq Ziyad',
        avatarUrl: null,
        onboardingCompleted: true,
      };

      useAuthStore.getState().setSession(mockSession, mockProfile);

      const state = useAuthStore.getState();
      expect(state.status).toBe('AUTHENTICATED');
      expect(state.isHydrated).toBe(true);
      expect(state.onboardingComplete).toBe(true);
      expect(state.user?.email).toBe('test@mizan.app');
    });

    test('Valid session with incomplete onboarding sets status to ONBOARDING_REQUIRED', () => {
      const mockSession = {
        access_token: 'valid_access_token',
        user: { id: 'usr_456', email: 'new@mizan.app', user_metadata: {} },
      } as any;

      const mockProfile = {
        id: 'usr_456',
        email: 'new@mizan.app',
        firstName: 'New',
        surname: 'User',
        displayName: 'New User',
        avatarUrl: null,
        onboardingCompleted: false,
      };

      useAuthStore.getState().setSession(mockSession, mockProfile);

      const state = useAuthStore.getState();
      expect(state.status).toBe('ONBOARDING_REQUIRED');
      expect(state.onboardingComplete).toBe(false);
    });

    test('Explicit logout clears session state completely', () => {
      const mockSession = {
        access_token: 'valid_access_token',
        user: { id: 'usr_123', email: 'test@mizan.app', user_metadata: {} },
      } as any;

      useAuthStore.getState().setSession(mockSession, null);
      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.status).toBe('UNAUTHENTICATED');
      expect(state.session).toBeNull();
      expect(state.user).toBeNull();
      expect(state.accessToken).toBeNull();
    });
  });

  // ── 2. GOOGLE OAUTH NEW VS RETURNING USER FLOWS ────────────────────────────
  describe('2. Google OAuth User Name & Flow Resolution', () => {
    test('Pre-fills first name and full name from Google given_name and family_name', () => {
      const googleUser = {
        id: 'g_101',
        user_metadata: {
          given_name: 'Muhammad',
          family_name: 'Al-Farabi',
          full_name: 'Muhammad Al-Farabi',
        },
      } as any;

      expect(resolveGoogleFirstName(googleUser)).toBe('Muhammad');
      expect(resolveGoogleFullName(googleUser)).toBe('Muhammad Al-Farabi');
    });

    test('Returning Google user with completed profile skips onboarding', () => {
      const returningProfile = {
        id: 'g_101',
        email: 'farabi@mizan.app',
        firstName: 'Muhammad',
        surname: 'Al-Farabi',
        displayName: 'Muhammad Al-Farabi',
        avatarUrl: null,
        onboardingCompleted: true,
      };

      const session = { access_token: 'tok_g', user: { id: 'g_101' } } as any;
      useAuthStore.getState().setSession(session, returningProfile);

      expect(useAuthStore.getState().status).toBe('AUTHENTICATED');
    });

    test('New Google user requires name confirmation and onboarding', () => {
      const newProfile = {
        id: 'g_102',
        email: 'newgoogle@mizan.app',
        firstName: 'New',
        surname: 'Google',
        displayName: 'New Google',
        avatarUrl: null,
        onboardingCompleted: false,
      };

      const session = { access_token: 'tok_g2', user: { id: 'g_102' } } as any;
      useAuthStore.getState().setSession(session, newProfile);

      expect(useAuthStore.getState().status).toBe('ONBOARDING_REQUIRED');
    });
  });

  // ── 3. EMAIL AUTH & BRANCHING RULES ──────────────────────────────────────
  describe('3. Email Auth & Branching Rules', () => {
    test('OTP verification on returning user establishes AUTHENTICATED status directly', () => {
      const returningEmailProfile = {
        id: 'e_201',
        email: 'returning@mizan.app',
        firstName: 'Hamza',
        surname: 'Yusuf',
        displayName: 'Hamza Yusuf',
        avatarUrl: null,
        onboardingCompleted: true,
      };

      const session = { access_token: 'tok_e', user: { id: 'e_201' } } as any;
      useAuthStore.getState().setSession(session, returningEmailProfile);

      expect(useAuthStore.getState().status).toBe('AUTHENTICATED');
      expect(useAuthStore.getState().onboardingComplete).toBe(true);
    });

    test('OTP verification on new user requires onboarding before AUTHENTICATED status', () => {
      const newEmailProfile = {
        id: 'e_202',
        email: 'newemail@mizan.app',
        firstName: 'Bilal',
        surname: 'Rabah',
        displayName: 'Bilal Rabah',
        avatarUrl: null,
        onboardingCompleted: false,
      };

      const session = { access_token: 'tok_e2', user: { id: 'e_202' } } as any;
      useAuthStore.getState().setSession(session, newEmailProfile);

      expect(useAuthStore.getState().status).toBe('ONBOARDING_REQUIRED');
      expect(useAuthStore.getState().onboardingComplete).toBe(false);

      // Complete onboarding
      useAuthStore.getState().setOnboardingComplete(true);
      expect(useAuthStore.getState().status).toBe('AUTHENTICATED');
    });
  });

  // ── 4. ERROR ISOLATION PRINCIPLE ─────────────────────────────────────────
  describe('4. Error Isolation Principle', () => {
    test('Setting a recoverable error does NOT invalidate session', () => {
      const session = { access_token: 'tok_active', user: { id: 'usr_active' } } as any;
      const profile = { id: 'usr_active', avatarUrl: null, onboardingCompleted: true } as any;

      useAuthStore.getState().setSession(session, profile);
      expect(useAuthStore.getState().status).toBe('AUTHENTICATED');

      // Feature error occurs (e.g. Zakat calculation error, network timeout)
      useAuthStore.getState().setError('Temporary feature error');

      // Session MUST remain AUTHENTICATED
      expect(useAuthStore.getState().status).toBe('AUTHENTICATED');
      expect(useAuthStore.getState().session).not.toBeNull();
    });

    test('Only explicit revokeSession sets status to SESSION_REVOKED', () => {
      const session = { access_token: 'tok_active', user: { id: 'usr_active' } } as any;
      const profile = { id: 'usr_active', avatarUrl: null, onboardingCompleted: true } as any;

      useAuthStore.getState().setSession(session, profile);
      useAuthStore.getState().revokeSession();

      expect(useAuthStore.getState().status).toBe('SESSION_REVOKED');
      expect(useAuthStore.getState().session).toBeNull();
    });
  });

});
