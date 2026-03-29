import { createReducer, on } from '@ngrx/store';
import { AuthActions, AuthUser, AuthTokens } from './auth.actions';

export interface AuthState {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  loading: boolean;
  /** true una vez que restoreSession se resuelve (éxito o fallo). Los guards esperan este flag. */
  sessionRestored: boolean;
  error: string | null;
  /** true cuando el email de recuperación fue enviado exitosamente */
  forgotPasswordSent: boolean;
  /** true cuando el reset de contraseña fue exitoso */
  resetPasswordSuccess: boolean;
}

const initialState: AuthState = {
  user: null,
  tokens: null,
  loading: false,
  sessionRestored: false,
  error: null,
  forgotPasswordSent: false,
  resetPasswordSuccess: false,
};

export const authReducer = createReducer(
  initialState,

  // ─── Login ───────────────────────────────────────────────────────────────
  on(AuthActions.login, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.loginSuccess, (state, { user, tokens }) => ({
    ...state,
    user,
    tokens,
    loading: false,
    error: null,
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ─── Register ─────────────────────────────────────────────────────────────
  on(AuthActions.register, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.registerSuccess, (state, { user, tokens }) => ({
    ...state,
    user,
    tokens,
    loading: false,
    error: null,
  })),
  on(AuthActions.registerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ─── Onboarding ───────────────────────────────────────────────────────────
  on(AuthActions.completeOnboarding, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.completeOnboardingSuccess, (state, { user }) => ({
    ...state,
    user,
    loading: false,
    error: null,
  })),
  on(AuthActions.completeOnboardingFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ─── Forgot Password ──────────────────────────────────────────────────────
  on(AuthActions.forgotPassword, (state) => ({ ...state, loading: true, error: null, forgotPasswordSent: false })),
  on(AuthActions.forgotPasswordSuccess, (state) => ({ ...state, loading: false, forgotPasswordSent: true })),
  on(AuthActions.forgotPasswordFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // ─── Reset Password ───────────────────────────────────────────────────────
  on(AuthActions.resetPassword, (state) => ({ ...state, loading: true, error: null, resetPasswordSuccess: false })),
  on(AuthActions.resetPasswordSuccess, (state) => ({ ...state, loading: false, resetPasswordSuccess: true })),
  on(AuthActions.resetPasswordFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // ─── Token Refresh ────────────────────────────────────────────────────────
  on(AuthActions.refreshTokensSuccess, (state, { tokens }) => ({ ...state, tokens })),
  on(AuthActions.refreshTokensFailure, () => ({ ...initialState, sessionRestored: true })),

  // ─── Session ──────────────────────────────────────────────────────────────
  on(AuthActions.logout, () => ({ ...initialState, sessionRestored: true })),
  on(AuthActions.restoreSessionSuccess, (state, { user, tokens }) => ({
    ...state,
    user,
    tokens,
    sessionRestored: true,
  })),
  on(AuthActions.restoreSessionFailure, (state) => ({
    ...initialState,
    sessionRestored: true,
  })),
);
