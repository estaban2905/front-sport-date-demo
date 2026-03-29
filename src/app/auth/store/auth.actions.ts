import { createActionGroup, emptyProps, props } from '@ngrx/store';

/** Identidad mínima de sesión. Para datos de perfil usar UserProfile del profile store. */
export interface AuthUser {
  id: string;
  email: string;
  role: string;
  onboardingCompleted: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    // Login
    'Login': props<{ email: string; password: string }>(),
    'Login Success': props<{ user: AuthUser; tokens: AuthTokens }>(),
    'Login Failure': props<{ error: string }>(),

    // Register
    'Register': props<{ fullName: string; email: string; password: string }>(),
    'Register Success': props<{ user: AuthUser; tokens: AuthTokens }>(),
    'Register Failure': props<{ error: string }>(),

    // Onboarding
    'Complete Onboarding': props<{ data: Record<string, unknown> }>(),
    'Complete Onboarding Success': props<{ user: AuthUser }>(),
    'Complete Onboarding Failure': props<{ error: string }>(),

    // Forgot Password
    'Forgot Password': props<{ email: string }>(),
    'Forgot Password Success': emptyProps(),
    'Forgot Password Failure': props<{ error: string }>(),

    // Reset Password
    'Reset Password': props<{ token: string; newPassword: string }>(),
    'Reset Password Success': emptyProps(),
    'Reset Password Failure': props<{ error: string }>(),

    // Session
    'Logout': emptyProps(),
    'Restore Session': emptyProps(),
    'Restore Session Success': props<{ user: AuthUser; tokens: AuthTokens }>(),
    'Restore Session Failure': emptyProps(),

    // Token Refresh
    'Refresh Tokens Success': props<{ tokens: AuthTokens }>(),
    'Refresh Tokens Failure': emptyProps(),
  },
});
