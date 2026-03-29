import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, tap, withLatestFrom } from 'rxjs';
import { AuthService } from '../auth.service';
import { AuthActions } from './auth.actions';
import { selectUser } from './auth.selectors';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private router = inject(Router);
  private store = inject(Store);

  // ─── Login ───────────────────────────────────────────────────────────────

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ email, password }) =>
        this.authService.login(email, password).pipe(
          map(({ user, accessToken, refreshToken }) =>
            AuthActions.loginSuccess({
              user: {
                id: user.id,
                email: user.email,
                role: user.role,
                onboardingCompleted: user.onboardingDone,
              },
              tokens: { accessToken, refreshToken },
            }),
          ),
          catchError((err) =>
            of(AuthActions.loginFailure({ error: err.error?.message ?? 'Error al iniciar sesión' })),
          ),
        ),
      ),
    ),
  );

  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(({ user, tokens }) => {
          this.authService.saveTokens(tokens);
          const route = user.onboardingCompleted ? '/profile' : '/auth/onboarding';
          void this.router.navigate([route]);
        }),
      ),
    { dispatch: false },
  );

  // ─── Register ─────────────────────────────────────────────────────────────

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      exhaustMap(({ fullName, email, password }) =>
        this.authService.register(fullName, email, password).pipe(
          map(({ user, accessToken, refreshToken }) =>
            AuthActions.registerSuccess({
              user: {
                id: user.id,
                email: user.email,
                role: user.role,
                onboardingCompleted: user.onboardingDone ?? false,
              },
              tokens: { accessToken, refreshToken },
            }),
          ),
          catchError((err) =>
            of(AuthActions.registerFailure({ error: err.error?.message ?? 'Error al registrarse' })),
          ),
        ),
      ),
    ),
  );

  registerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.registerSuccess),
        tap(({ tokens }) => {
          this.authService.saveTokens(tokens);
          void this.router.navigate(['/auth/onboarding']);
        }),
      ),
    { dispatch: false },
  );

  // ─── Onboarding ───────────────────────────────────────────────────────────

  completeOnboarding$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.completeOnboarding),
      withLatestFrom(this.store.select(selectUser)),
      exhaustMap(([{ data }, currentUser]) =>
        this.authService.onboarding(data).pipe(
          map(() =>
            AuthActions.completeOnboardingSuccess({
              user: { ...currentUser!, onboardingCompleted: true },
            }),
          ),
          catchError((err) =>
            of(
              AuthActions.completeOnboardingFailure({
                error: err.error?.message ?? 'Error al completar el perfil',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  onboardingSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.completeOnboardingSuccess),
        tap(() => void this.router.navigate(['/profile'])),
      ),
    { dispatch: false },
  );

  // ─── Session ──────────────────────────────────────────────────────────────

  restoreSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.restoreSession),
      exhaustMap(() => {
        const tokens = this.authService.loadTokens();
        if (!tokens) return of(AuthActions.restoreSessionFailure());
        return this.authService.getMe().pipe(
          map((user) => AuthActions.restoreSessionSuccess({ user, tokens })),
          catchError(() => of(AuthActions.restoreSessionFailure())),
        );
      }),
    ),
  );

  logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        tap(() => {
          this.authService.clearTokens();
          void this.router.navigate(['/auth/login']);
        }),
      ),
    { dispatch: false },
  );

  // ─── Forgot Password ──────────────────────────────────────────────────────

  forgotPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.forgotPassword),
      exhaustMap(({ email }) =>
        this.authService.forgotPassword(email).pipe(
          map(() => AuthActions.forgotPasswordSuccess()),
          catchError((err) =>
            of(AuthActions.forgotPasswordFailure({
              error: err.error?.message ?? 'Error al enviar el correo de recuperación',
            })),
          ),
        ),
      ),
    ),
  );

  // ─── Reset Password ───────────────────────────────────────────────────────

  resetPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.resetPassword),
      exhaustMap(({ token, newPassword }) =>
        this.authService.resetPassword(token, newPassword).pipe(
          map(() => AuthActions.resetPasswordSuccess()),
          catchError((err) =>
            of(AuthActions.resetPasswordFailure({
              error: err.error?.message ?? 'Error al restablecer la contraseña',
            })),
          ),
        ),
      ),
    ),
  );

  resetPasswordSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.resetPasswordSuccess),
        tap(() => void this.router.navigate(['/auth/login'], {
          queryParams: { reset: 'success' },
        })),
      ),
    { dispatch: false },
  );
}
