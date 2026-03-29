import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthUser, AuthTokens } from './store/auth.actions';

/** Shape real que devuelve el backend (antes del mapeo a AuthUser) */
interface BackendUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  onboardingDone: boolean;
  avatarUrl: string | null;
}

export interface LoginResponse {
  user: BackendUser;
  accessToken: string;
  refreshToken: string;
}

const TOKEN_KEY = 'sportdate_tokens';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ─── Token refresh coordination (usado por el interceptor) ────────────────
  isRefreshing = false;
  readonly refreshSubject$ = new BehaviorSubject<AuthTokens | null>(null);

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { email, password });
  }

  register(fullName: string, email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/register`, {
      fullName,
      email,
      password,
    });
  }

  onboarding(data: Record<string, unknown>): Observable<{ message: string; user: AuthUser }> {
    return this.http.patch<{ message: string; user: AuthUser }>(`${this.apiUrl}/auth/onboarding`, data);
  }

  getMe(): Observable<AuthUser> {
    return this.http.get<any>(`${this.apiUrl}/profile/me`).pipe(
      map((user) => ({
        id: user.id,
        email: user.email,
        role: user.role,
        onboardingCompleted: user.onboardingDone ?? false,
      })),
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/logout`, {});
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/reset-password`, { token, newPassword });
  }

  refreshTokens(refreshToken: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/refresh`, { refreshToken });
  }

  // ─── Token storage ────────────────────────────────────────────────────────

  saveTokens(tokens: AuthTokens): void {
    localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
  }

  loadTokens(): AuthTokens | null {
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthTokens;
    } catch {
      return null;
    }
  }

  clearTokens(): void {
    localStorage.removeItem(TOKEN_KEY);
  }
}
