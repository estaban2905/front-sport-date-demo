import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { switchMap, take, catchError, throwError, filter } from 'rxjs';
import { AuthService } from '../../auth/auth.service';
import { AuthActions, AuthTokens } from '../../auth/store/auth.actions';
import { selectToken } from '../../auth/store/auth.selectors';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(Store);
  const authService = inject(AuthService);

  return store.select(selectToken).pipe(
    take(1),
    switchMap((token) => {
      // Fallback to localStorage if store token is null (fixes race condition during session restoration)
      const storedTokens = authService.loadTokens();
      const finalToken = token || (storedTokens ? storedTokens.accessToken : null);
      const authReq = addToken(req, finalToken);

      return next(authReq).pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status !== 401 || isAuthRoute(req.url)) {
            return throwError(() => error);
          }
          return handleTokenRefresh(req, next, store, authService);
        }),
      );
    }),
  );
};

function addToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  if (!token) return req;
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}

function isAuthRoute(url: string): boolean {
  return (
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/refresh') ||
    url.includes('/auth/forgot-password') ||
    url.includes('/auth/reset-password')
  );
}

function handleTokenRefresh(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  store: Store,
  authService: AuthService,
) {
  const tokens = authService.loadTokens();

  if (!tokens?.refreshToken) {
    store.dispatch(AuthActions.logout());
    return throwError(() => new Error('No refresh token available'));
  }

  // Si ya hay un refresh en curso, esperar el resultado
  if (authService.isRefreshing) {
    return authService.refreshSubject$.pipe(
      filter((t): t is AuthTokens => t !== null),
      take(1),
      switchMap((newTokens) => next(addToken(req, newTokens.accessToken))),
    );
  }

  authService.isRefreshing = true;
  authService.refreshSubject$.next(null);

  return authService.refreshTokens(tokens.refreshToken).pipe(
    switchMap(({ accessToken, refreshToken }) => {
      const newTokens: AuthTokens = { accessToken, refreshToken };
      authService.saveTokens(newTokens);
      authService.isRefreshing = false;
      authService.refreshSubject$.next(newTokens);
      store.dispatch(AuthActions.refreshTokensSuccess({ tokens: newTokens }));
      return next(addToken(req, accessToken));
    }),
    catchError((err) => {
      authService.isRefreshing = false;
      authService.refreshSubject$.next(null);
      store.dispatch(AuthActions.logout());
      return throwError(() => err);
    }),
  );
}
