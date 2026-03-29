import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectUser = createSelector(selectAuthState, (s) => s.user);
export const selectToken = createSelector(selectAuthState, (s) => s.tokens?.accessToken ?? null);
export const selectAuthLoading = createSelector(selectAuthState, (s) => s.loading);
export const selectAuthError = createSelector(selectAuthState, (s) => s.error);
export const selectIsAuthenticated = createSelector(selectAuthState, (s) => !!s.user);
export const selectOnboardingCompleted = createSelector(
  selectAuthState,
  (s) => s.user?.onboardingCompleted ?? false,
);
/** true cuando restoreSession ya se resolvió (éxito o fallo). Guards lo usan para evitar race conditions. */
export const selectSessionRestored = createSelector(selectAuthState, (s) => s.sessionRestored);
export const selectForgotPasswordSent = createSelector(selectAuthState, (s) => s.forgotPasswordSent);
export const selectResetPasswordSuccess = createSelector(selectAuthState, (s) => s.resetPasswordSuccess);
export const selectRefreshToken = createSelector(selectAuthState, (s) => s.tokens?.refreshToken ?? null);
