import { createReducer, on } from '@ngrx/store';
import { ProfileActions, UserProfile, RankInfo, WeeklyActivity, RecentActivity, NotificationPreferences } from './profile.actions';

export interface ProfileState {
  profile: UserProfile | null;
  rank: RankInfo | null;
  weeklyActivity: WeeklyActivity[] | null;
  recentActivity: RecentActivity[] | null;
  notificationPreferences: NotificationPreferences | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: ProfileState = {
  profile: null,
  rank: null,
  weeklyActivity: null,
  recentActivity: null,
  notificationPreferences: null,
  loading: false,
  saving: false,
  error: null,
};

export const profileReducer = createReducer(
  initialState,

  // ─── Reset ────────────────────────────────────────────────────────────────
  on(ProfileActions.clearProfile, () => ({ ...initialState })),

  // ─── Load ─────────────────────────────────────────────────────────────────
  on(ProfileActions.loadProfile, (state) => ({ ...state, loading: true, error: null })),
  on(ProfileActions.loadProfileSuccess, (state, { profile }) => ({
    ...state,
    profile,
    loading: false,
  })),
  on(ProfileActions.loadProfileFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ─── Update ───────────────────────────────────────────────────────────────
  on(ProfileActions.updateProfile, (state) => ({ ...state, saving: true, error: null })),
  on(ProfileActions.updateProfileSuccess, (state, { profile }) => ({
    ...state,
    profile: state.profile ? { ...state.profile, ...profile } : profile,
    saving: false,
  })),
  on(ProfileActions.updateProfileFailure, (state, { error }) => ({
    ...state,
    saving: false,
    error,
  })),

  // ─── Sports ───────────────────────────────────────────────────────────────
  on(ProfileActions.updateSports, (state) => ({ ...state, saving: true, error: null })),
  on(ProfileActions.updateSportsSuccess, (state, { sports }) => ({
    ...state,
    profile: state.profile ? { ...state.profile, sports } : null,
    saving: false,
  })),
  on(ProfileActions.updateSportsFailure, (state, { error }) => ({ ...state, saving: false, error })),

  // ─── Availability ─────────────────────────────────────────────────────────
  on(ProfileActions.updateAvailability, (state) => ({ ...state, saving: true, error: null })),
  on(ProfileActions.updateAvailabilitySuccess, (state, { slots }) => ({
    ...state,
    profile: state.profile ? { ...state.profile, availability: slots } : null,
    saving: false,
  })),
  on(ProfileActions.updateAvailabilityFailure, (state, { error }) => ({
    ...state,
    saving: false,
    error,
  })),

  // ─── Rank ─────────────────────────────────────────────────────────────────
  on(ProfileActions.loadRank, (state) => ({ ...state, loading: true, error: null })),
  on(ProfileActions.loadRankSuccess, (state, { rank }) => ({
    ...state,
    rank,
    loading: false,
  })),
  on(ProfileActions.loadRankFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ─── Weekly Activity ──────────────────────────────────────────────────────
  on(ProfileActions.loadWeeklyActivity, (state) => ({ ...state, loading: true, error: null })),
  on(ProfileActions.loadWeeklyActivitySuccess, (state, { activity }) => ({
    ...state,
    weeklyActivity: activity,
    loading: false,
  })),
  on(ProfileActions.loadWeeklyActivityFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ─── Recent Activity ──────────────────────────────────────────────────────
  on(ProfileActions.loadRecentActivity, (state) => ({ ...state, loading: true, error: null })),
  on(ProfileActions.loadRecentActivitySuccess, (state, { activity }) => ({
    ...state,
    recentActivity: activity,
    loading: false,
  })),
  on(ProfileActions.loadRecentActivityFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ─── Badges ───────────────────────────────────────────────────────────────
  on(ProfileActions.evaluateBadges, (state) => ({ ...state, saving: true, error: null })),
  on(ProfileActions.evaluateBadgesSuccess, (state, { newBadges }) => ({
    ...state,
    profile: state.profile ? { ...state.profile, badges: [...state.profile.badges, ...newBadges] } : null,
    saving: false,
  })),
  on(ProfileActions.evaluateBadgesFailure, (state, { error }) => ({
    ...state,
    saving: false,
    error,
  })),

  // ─── Notification Preferences ─────────────────────────────────────────────
  on(ProfileActions.loadNotificationPreferences, (state) => ({ ...state, loading: true, error: null })),
  on(ProfileActions.loadNotificationPreferencesSuccess, (state, { preferences }) => ({
    ...state,
    notificationPreferences: preferences,
    loading: false,
  })),
  on(ProfileActions.loadNotificationPreferencesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(ProfileActions.updateNotificationPreferences, (state) => ({ ...state, saving: true, error: null })),
  on(ProfileActions.updateNotificationPreferencesSuccess, (state, { preferences }) => ({
    ...state,
    notificationPreferences: preferences,
    saving: false,
  })),
  on(ProfileActions.updateNotificationPreferencesFailure, (state, { error }) => ({
    ...state,
    saving: false,
    error,
  })),
);
