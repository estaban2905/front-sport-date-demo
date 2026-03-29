import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

import { ProfileService } from '../profile.service';
import { ProfileActions } from './profile.actions';
import { AuthActions } from '../../auth/store/auth.actions';

@Injectable()
export class ProfileEffects {
  private actions$ = inject(Actions);
  private profileService = inject(ProfileService);

  // ─── Al hacer logout, limpiar store de perfil ─────────────────────────────
  clearProfileOnLogout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      map(() => ProfileActions.clearProfile()),
    ),
  );

  // ─── Carga el perfil completo ─────────────────────────────────────────────
  loadProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.loadProfile),
      exhaustMap(() =>
        this.profileService.getProfile().pipe(
          map((profile) => ProfileActions.loadProfileSuccess({ profile })),
          catchError((err) =>
            of(
              ProfileActions.loadProfileFailure({
                error: err.error?.message ?? 'Error al cargar el perfil',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ─── Guarda datos básicos ──────────────────────────────────────────────────
  updateProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.updateProfile),
      switchMap(({ data }) =>
        this.profileService.updateProfile(data).pipe(
          map((profile) => ProfileActions.updateProfileSuccess({ profile })),
          catchError((err) =>
            of(
              ProfileActions.updateProfileFailure({
                error: err.error?.message ?? 'Error al actualizar el perfil',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ─── Guarda deportes ──────────────────────────────────────────────────────
  updateSports$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.updateSports),
      switchMap(({ sports }) =>
        this.profileService.updateSports(sports).pipe(
          map((updated) => ProfileActions.updateSportsSuccess({ sports: updated })),
          catchError((err) =>
            of(
              ProfileActions.updateSportsFailure({
                error: err.error?.message ?? 'Error al actualizar deportes',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ─── Guarda disponibilidad ────────────────────────────────────────────────
  updateAvailability$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.updateAvailability),
      switchMap(({ slots }) =>
        this.profileService.updateAvailability(slots).pipe(
          map((updated) => ProfileActions.updateAvailabilitySuccess({ slots: updated })),
          catchError((err) =>
            of(
              ProfileActions.updateAvailabilityFailure({
                error: err.error?.message ?? 'Error al guardar disponibilidad',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ─── Rank ──────────────────────────────────────────────────────────────────
  loadRank$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.loadRank),
      switchMap(() =>
        this.profileService.getRank().pipe(
          map((rank) => ProfileActions.loadRankSuccess({ rank })),
          catchError((err) =>
            of(
              ProfileActions.loadRankFailure({
                error: err.error?.message ?? 'Error al cargar el ranking',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ─── Weekly Activity ──────────────────────────────────────────────────────
  loadWeeklyActivity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.loadWeeklyActivity),
      switchMap(() =>
        this.profileService.getWeeklyActivity().pipe(
          map((activity) => ProfileActions.loadWeeklyActivitySuccess({ activity })),
          catchError((err) =>
            of(
              ProfileActions.loadWeeklyActivityFailure({
                error: err.error?.message ?? 'Error al cargar actividad semanal',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ─── Recent Activity ──────────────────────────────────────────────────────
  loadRecentActivity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.loadRecentActivity),
      switchMap(() =>
        this.profileService.getRecentActivity().pipe(
          map((activity) => ProfileActions.loadRecentActivitySuccess({ activity })),
          catchError((err) =>
            of(
              ProfileActions.loadRecentActivityFailure({
                error: err.error?.message ?? 'Error al cargar actividad reciente',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ─── Evaluate Badges ──────────────────────────────────────────────────────
  evaluateBadges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.evaluateBadges),
      switchMap(() =>
        this.profileService.evaluateBadges().pipe(
          map((newBadges) => ProfileActions.evaluateBadgesSuccess({ newBadges })),
          catchError((err) =>
            of(
              ProfileActions.evaluateBadgesFailure({
                error: err.error?.message ?? 'Error al evaluar badges',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ─── Notification Preferences ─────────────────────────────────────────────
  loadNotificationPreferences$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.loadNotificationPreferences),
      switchMap(() =>
        this.profileService.getNotificationPreferences().pipe(
          map((preferences) => ProfileActions.loadNotificationPreferencesSuccess({ preferences })),
          catchError((err) =>
            of(
              ProfileActions.loadNotificationPreferencesFailure({
                error: err.error?.message ?? 'Error al cargar preferencias de notificación',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateNotificationPreferences$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfileActions.updateNotificationPreferences),
      switchMap(({ preferences }) =>
        this.profileService.updateNotificationPreferences(preferences).pipe(
          map((updated) => ProfileActions.updateNotificationPreferencesSuccess({ preferences: updated })),
          catchError((err) =>
            of(
              ProfileActions.updateNotificationPreferencesFailure({
                error: err.error?.message ?? 'Error al actualizar preferencias de notificación',
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
