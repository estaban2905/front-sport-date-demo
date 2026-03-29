import { createActionGroup, emptyProps, props } from '@ngrx/store';

// ─── Modelos ──────────────────────────────────────────────────────────────────

export interface UserSport {
  sportId: string;
  sportName: string;
  icon: string;
  skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
}

export interface AvailabilitySlot {
  id?: string;
  dayOfWeek: number; // 0 = Lunes … 6 = Domingo
  timeFrom: string;  // "HH:mm"
  timeTo: string;    // "HH:mm"
  active: boolean;
  freeSchedule?: boolean; // heredado del flag global de disponibilidad libre
}

export interface UserStats {
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;           // 0‑100
  matchesCreated: number;
  sportsmanshipScore: number; // 1‑5
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;   // Material icon name
  color: string;  // CSS color / accent
  earnedAt: string; // ISO date string
}

export interface RankInfo {
  rank: number;
  totalPlayers: number;
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
}

export interface WeeklyActivity {
  day: number; // 0-6 (Monday-Sunday)
  count: number;
}

export interface RecentActivity {
  id: string;
  type: string;   // 'match', 'tournament', etc.
  title: string;
  date: string;
  status: string; // 'confirmed', 'pending', 'completed'
  sport?: string;
  matchId?: string;     // id para navegar al detalle de la partida
  opponentName?: string;
  score?: string;
  venue?: string;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  eventReminders: boolean;
  newMessages: boolean;
  weeklyDigest: boolean;
}

/** Fuente de verdad única para todos los datos del usuario. */
export interface UserProfile {
  // ─── Identidad (espejo de AuthUser, fuente: backend) ──────────────────────
  id: string;
  email: string;
  role: string;

  // ─── Datos personales ─────────────────────────────────────────────────────
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  birthdate: string;

  // ─── Ubicación ────────────────────────────────────────────────────────────
  city: string;
  lat: number | null;
  lng: number | null;
  searchRadius: number;

  // ─── Disponibilidad ───────────────────────────────────────────────────────
  freeSchedule: boolean;
  availability: AvailabilitySlot[];

  // ─── Deportes ─────────────────────────────────────────────────────────────
  sports: UserSport[];

  // ─── Estadísticas y logros ────────────────────────────────────────────────
  stats: UserStats;
  badges: Badge[];
}

export interface UpdateSportsItem {
  sportId: number;
  skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
}

export interface UpdateProfileDto {
  fullName: string;
  bio: string;
  city: string;
  birthdate: string;
  avatarUrl: string | null;
  lat?: number | null;
  lng?: number | null;
  searchRadius?: number;
}

// ─── Actions ──────────────────────────────────────────────────────────────────

export const ProfileActions = createActionGroup({
  source: 'Profile',
  events: {
    // Reset
    'Clear Profile': emptyProps(),

    // Carga
    'Load Profile': emptyProps(),
    'Load Profile Success': props<{ profile: UserProfile }>(),
    'Load Profile Failure': props<{ error: string }>(),

    // Edición de datos básicos
    'Update Profile': props<{ data: UpdateProfileDto }>(),
    'Update Profile Success': props<{ profile: UserProfile }>(),
    'Update Profile Failure': props<{ error: string }>(),

    // Deportes
    'Update Sports': props<{ sports: UpdateSportsItem[] }>(),
    'Update Sports Success': props<{ sports: UserSport[] }>(),
    'Update Sports Failure': props<{ error: string }>(),

    // Disponibilidad
    'Update Availability': props<{ slots: AvailabilitySlot[] }>(),
    'Update Availability Success': props<{ slots: AvailabilitySlot[] }>(),
    'Update Availability Failure': props<{ error: string }>(),

    // Rank y leaderboard
    'Load Rank': emptyProps(),
    'Load Rank Success': props<{ rank: RankInfo }>(),
    'Load Rank Failure': props<{ error: string }>(),

    // Actividad
    'Load Weekly Activity': emptyProps(),
    'Load Weekly Activity Success': props<{ activity: WeeklyActivity[] }>(),
    'Load Weekly Activity Failure': props<{ error: string }>(),

    'Load Recent Activity': emptyProps(),
    'Load Recent Activity Success': props<{ activity: RecentActivity[] }>(),
    'Load Recent Activity Failure': props<{ error: string }>(),

    // Badges
    'Evaluate Badges': emptyProps(),
    'Evaluate Badges Success': props<{ newBadges: Badge[] }>(),
    'Evaluate Badges Failure': props<{ error: string }>(),

    // Notificaciones
    'Load Notification Preferences': emptyProps(),
    'Load Notification Preferences Success': props<{ preferences: NotificationPreferences }>(),
    'Load Notification Preferences Failure': props<{ error: string }>(),

    'Update Notification Preferences': props<{ preferences: NotificationPreferences }>(),
    'Update Notification Preferences Success': props<{ preferences: NotificationPreferences }>(),
    'Update Notification Preferences Failure': props<{ error: string }>(),
  },
});
