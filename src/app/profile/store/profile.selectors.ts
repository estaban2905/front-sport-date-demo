import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProfileState } from './profile.reducer';

export const selectProfileState = createFeatureSelector<ProfileState>('profile');

// ─── Base ──────────────────────────────────────────────────────────────────────
export const selectProfile = createSelector(selectProfileState, (s) => s.profile);
export const selectProfileLoading = createSelector(selectProfileState, (s) => s.loading);
export const selectProfileSaving = createSelector(selectProfileState, (s) => s.saving);
export const selectProfileError = createSelector(selectProfileState, (s) => s.error);

// ─── Identidad / display ───────────────────────────────────────────────────────
/** Nombre para mostrar en UI (header, menú, etc.) */
export const selectUserDisplayName = createSelector(selectProfile, (p) => p?.fullName ?? null);
/** URL del avatar para mostrar en UI */
export const selectUserAvatar = createSelector(selectProfile, (p) => p?.avatarUrl ?? null);

// ─── Datos personales ──────────────────────────────────────────────────────────
export const selectStats = createSelector(selectProfile, (p) => p?.stats ?? null);
export const selectBadges = createSelector(selectProfile, (p) => p?.badges ?? []);

// ─── Deportes y disponibilidad ─────────────────────────────────────────────────
export const selectSports = createSelector(selectProfile, (p) => p?.sports ?? []);
export const selectAvailability = createSelector(selectProfile, (p) => p?.availability ?? []);
export const selectFreeSchedule = createSelector(selectProfile, (p) => p?.freeSchedule ?? false);

// ─── Ubicación ─────────────────────────────────────────────────────────────────
export const selectUserLocation = createSelector(selectProfile, (p) =>
  p ? { city: p.city, lat: p.lat, lng: p.lng, searchRadius: p.searchRadius } : null,
);

// ─── Actividad y ranking ───────────────────────────────────────────────────────
export const selectRank = createSelector(selectProfileState, (s) => s.rank);
export const selectWeeklyActivity = createSelector(selectProfileState, (s) => s.weeklyActivity);
export const selectRecentActivity = createSelector(selectProfileState, (s) => s.recentActivity);
export const selectNotificationPreferences = createSelector(selectProfileState, (s) => s.notificationPreferences);
