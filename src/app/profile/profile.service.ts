import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import {
  AvailabilitySlot,
  Badge,
  RankInfo,
  RecentActivity,
  UpdateProfileDto,
  UpdateSportsItem,
  UserProfile,
  UserSport,
  WeeklyActivity,
} from './store/profile.actions';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/profile`;

  // Transforma la respuesta anidada del backend al shape plano que espera el frontend
  getProfile(): Observable<UserProfile> {
    return this.http.get<any>(`${this.base}/me`).pipe(
      map((user) => ({
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl ?? null,
        bio: user.bio ?? null,
        birthdate: user.birthdate ?? '',
        city: user.city ?? '',
        lat: user.lat != null ? Number(user.lat) : null,
        lng: user.lng != null ? Number(user.lng) : null,
        searchRadius: user.searchRadius ?? 10,
        freeSchedule: user.freeSchedule ?? false,
        sports: (user.sports ?? []).map((s: any) => ({
          sportId: String(s.sportId),
          sportName: s.sport.name,
          icon: s.sport.icon,
          skillLevel: s.skillLevel,
        })),
        availability: (user.availabilitySlots ?? []).map((s: any) => ({
          id: s.id,
          dayOfWeek: s.dayOfWeek,
          timeFrom: s.timeFrom,
          timeTo: s.timeTo,
          active: s.active,
        })),
        stats: {
          gamesPlayed: user.stats?.gamesPlayed ?? 0,
          gamesWon: user.stats?.gamesWon ?? 0,
          winRate: user.winRate ?? 0,
          matchesCreated: user.stats?.matchesCreated ?? 0,
          sportsmanshipScore: Number(user.stats?.sportsmanshipScore ?? 0),
        },
        badges: (user.badges ?? []).map((b: any) => ({
          id: String(b.badge.id),
          name: b.badge.name,
          description: b.badge.description ?? '',
          icon: b.badge.icon,
          color: b.badge.color ?? '#1976d2',
          earnedAt: b.earnedAt,
        })),
      }))
    );
  }

  updateProfile(data: UpdateProfileDto): Observable<UserProfile> {
    return this.http.patch<UserProfile>(`${this.base}/me`, data);
  }

  updateSports(sports: UpdateSportsItem[]): Observable<UserSport[]> {
    return this.http.put<any[]>(`${this.base}/me/sports`, { sports }).pipe(
      map((items) =>
        items.map((s: any) => ({
          sportId: String(s.sportId),
          sportName: s.sport.name,
          icon: s.sport.icon,
          skillLevel: s.skillLevel,
        })),
      ),
    );
  }

  updateAvailability(slots: AvailabilitySlot[]): Observable<AvailabilitySlot[]> {
    const slotsToSend = slots.map(({ active, ...slot }) => slot);
    return this.http.put<AvailabilitySlot[]>(`${this.base}/me/availability`, { slots: slotsToSend });
  }

  // Backend retorna { rank, totalPlayers, gamesPlayed, gamesWon, winRate }
  getRank(): Observable<RankInfo> {
    return this.http.get<any>(`${this.base}/me/rank`).pipe(
      map((res) => ({
        rank: res.rank ?? 0,
        totalPlayers: res.totalPlayers ?? 0,
        gamesPlayed: res.gamesPlayed ?? 0,
        gamesWon: res.gamesWon ?? 0,
        winRate: res.winRate ?? 0,
      }))
    );
  }

  // Backend retorna { totalGames, byDay: Record<isoDate, count>, participations[] }
  // Se transforma a WeeklyActivity[] con day = índice 0-6 (lunes=0)
  getWeeklyActivity(): Observable<WeeklyActivity[]> {
    return this.http.get<any>(`${this.base}/me/activity/weekly`).pipe(
      map((res) => {
        const byDay: Record<string, number> = res.byDay ?? {};
        return Object.entries(byDay).map(([date, count]) => {
          const jsDay = new Date(date + 'T12:00:00').getDay(); // 0=domingo en JS
          return { day: (jsDay + 6) % 7, count };             // convertir a 0=lunes
        });
      })
    );
  }

  // Backend retorna { gameId, title, sport, scheduledAt, venueName, status, playerCount, joinedAt }
  getRecentActivity(): Observable<RecentActivity[]> {
    return this.http.get<any[]>(`${this.base}/me/activity/recent`).pipe(
      map((items) =>
        items.map((item: any) => ({
          id: item.gameId,
          type: 'match',
          title: item.title,
          date: item.scheduledAt,
          status: (item.status as string)?.toLowerCase() ?? '',
          sport: item.sport?.name,
          matchId: item.gameId,
          venue: item.venueName ?? '',
        }))
      )
    );
  }

  // Backend retorna { awarded: Badge[] } — se extrae el array
  evaluateBadges(): Observable<Badge[]> {
    return this.http.post<{ awarded: any[] }>(`${this.base}/me/badges/evaluate`, {}).pipe(
      map((res) => res.awarded ?? [])
    );
  }

  // Endpoint corregido: /notifications (no /notification-preferences)
  getNotificationPreferences(): Observable<any> {
    return this.http.get<any>(`${this.base}/me/notifications`);
  }

  updateNotificationPreferences(preferences: any): Observable<any> {
    return this.http.patch<any>(`${this.base}/me/notifications`, preferences);
  }
}
