import { HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { of, delay } from 'rxjs';

// ─── Datos dummy compartidos ──────────────────────────────────────────────────

/** Solo campos de sesión — ver MOCK_PROFILE para datos completos */
const MOCK_USER = {
  id: 'mock-user-001',
  email: 'carlos.gomez@sportdate.dev',
  role: 'USER',
  onboardingCompleted: true,
};

const MOCK_TOKENS = {
  access_token: 'mock-access-token-xyz',
  refresh_token: 'mock-refresh-token-xyz',
};

/** Fuente de verdad completa del usuario — todos los datos viven aquí */
const MOCK_PROFILE = {
  // Identidad
  id: 'mock-user-001',
  email: 'carlos.gomez@sportdate.dev',
  role: 'USER',

  // Datos personales
  fullName: 'Carlos Gómez',
  avatarUrl: 'https://i.pravatar.cc/150?u=sportdate-mock',
  bio: 'Apasionado del deporte y la competición. Siempre listo para un partido.',
  birthdate: '1995-06-15',

  // Ubicación
  city: 'Madrid',
  lat: 40.4168,
  lng: -3.7038,
  searchRadius: 15,

  // Disponibilidad
  freeSchedule: false,
  availability: [
    { id: 'slot-1', dayOfWeek: 1, timeFrom: '18:00', timeTo: '20:00', active: true },
    { id: 'slot-2', dayOfWeek: 3, timeFrom: '19:00', timeTo: '21:00', active: true },
    { id: 'slot-3', dayOfWeek: 6, timeFrom: '10:00', timeTo: '13:00', active: true },
  ],

  // Deportes
  sports: [
    { sportId: '1', sportName: 'Fútbol', icon: 'sports_soccer', skillLevel: 'ADVANCED' },
    { sportId: '2', sportName: 'Tenis', icon: 'sports_tennis', skillLevel: 'INTERMEDIATE' },
    { sportId: '3', sportName: 'Baloncesto', icon: 'sports_basketball', skillLevel: 'BEGINNER' },
  ],

  // Estadísticas
  stats: {
    gamesPlayed: 47,
    gamesWon: 31,
    winRate: 66,
    matchesCreated: 12,
    sportsmanshipScore: 4.7,
  },

  // Logros
  badges: [
    {
      id: 'badge-1',
      name: 'Primer Partido',
      description: 'Jugaste tu primer partido en SportDate.',
      icon: 'emoji_events',
      color: '#FFD700',
      earnedAt: '2025-09-01T10:00:00Z',
    },
    {
      id: 'badge-2',
      name: 'Racha Ganadora',
      description: 'Ganaste 5 partidos consecutivos.',
      icon: 'local_fire_department',
      color: '#FF5722',
      earnedAt: '2025-11-20T14:30:00Z',
    },
    {
      id: 'badge-3',
      name: 'Fair Play',
      description: 'Puntuación de deportividad superior a 4.5.',
      icon: 'thumb_up',
      color: '#4CAF50',
      earnedAt: '2026-01-10T09:15:00Z',
    },
  ],
};

const MOCK_RANK = { rank: 14, totalUsers: 238 };

const MOCK_WEEKLY_ACTIVITY = [
  { day: 0, count: 1 },
  { day: 1, count: 3 },
  { day: 2, count: 0 },
  { day: 3, count: 2 },
  { day: 4, count: 1 },
  { day: 5, count: 4 },
  { day: 6, count: 2 },
];

const MOCK_RECENT_ACTIVITY = [
  {
    id: 'act-1',
    matchId: 'match-001',
    type: 'match',
    title: 'Fútbol 7 · Parque del Retiro',
    date: '2026-03-25T18:00:00Z',
    status: 'confirmed',
    sport: 'Fútbol',
    opponentName: 'Equipo Retiro FC',
    venue: 'Parque del Retiro, Madrid',
  },
  {
    id: 'act-2',
    matchId: 'match-002',
    type: 'match',
    title: 'Tenis dobles · Club Deportivo Norte',
    date: '2026-03-22T19:30:00Z',
    status: 'completed',
    sport: 'Tenis',
    opponentName: 'Roberto Sánchez',
    score: '6-3, 6-4',
    venue: 'Club Deportivo Norte, Madrid',
  },
  {
    id: 'act-3',
    matchId: 'tournament-001',
    type: 'tournament',
    title: 'Torneo Primavera · Baloncesto 3x3',
    date: '2026-03-15T10:00:00Z',
    status: 'completed',
    sport: 'Baloncesto',
    venue: 'Polideportivo Central, Madrid',
  },
  {
    id: 'act-4',
    matchId: 'match-003',
    type: 'match',
    title: 'Fútbol sala · Polideportivo Sur',
    date: '2026-03-10T20:00:00Z',
    status: 'pending',
    sport: 'Fútbol',
    venue: 'Polideportivo Sur, Madrid',
  },
];

const MOCK_NOTIFICATION_PREFERENCES = {
  emailNotifications: true,
  pushNotifications: false,
  eventReminders: true,
  newMessages: true,
  weeklyDigest: false,
};

const MOCK_SPORTS = [
  { id: 1, name: 'Fútbol', icon: 'sports_soccer', description: 'Fútbol 11, 7 o sala' },
  { id: 2, name: 'Tenis', icon: 'sports_tennis', description: 'Individual o dobles' },
  { id: 3, name: 'Baloncesto', icon: 'sports_basketball', description: '5x5 o 3x3' },
  { id: 4, name: 'Pádel', icon: 'sports_tennis', description: 'Dobles en pista cerrada' },
  { id: 5, name: 'Voleibol', icon: 'sports_volleyball', description: 'Playa o interior' },
  { id: 6, name: 'Ciclismo', icon: 'directions_bike', description: 'Ruta o montaña' },
  { id: 7, name: 'Natación', icon: 'pool', description: 'Piscina o aguas abiertas' },
  { id: 8, name: 'Running', icon: 'directions_run', description: 'Carreras y trail' },
];

// ─── Estado mutable del mock (simula persistencia del backend) ───────────────
let mockProfileState = { ...MOCK_PROFILE };

// ─── Tabla de respuestas mock ─────────────────────────────────────────────────

function getMockResponse(req: HttpRequest<unknown>): unknown | null {
  const url = req.url;
  const method = req.method;

  // Auth
  if (method === 'POST' && url.includes('/auth/login')) {
    return { user: MOCK_USER, ...MOCK_TOKENS };
  }
  if (method === 'POST' && url.includes('/auth/register')) {
    mockProfileState = { ...MOCK_PROFILE }; // reset al registrarse
    return { user: { ...MOCK_USER, onboardingCompleted: false }, ...MOCK_TOKENS };
  }
  if (method === 'PATCH' && url.includes('/auth/onboarding')) {
    // Persiste los datos del onboarding en el estado mock del perfil
    const body = req.body as Record<string, unknown>;

    // Mapear sports de { sportId, skillLevel } → UserSport con nombre e icono
    type OnboardingSport = { sportId: number; skillLevel: string };
    const mappedSports = body['sports']
      ? (body['sports'] as OnboardingSport[]).map((s) => {
          const found = MOCK_SPORTS.find((ms) => ms.id === s.sportId);
          return {
            sportId: String(s.sportId),
            sportName: found?.name ?? '',
            icon: found?.icon ?? 'sports',
            skillLevel: s.skillLevel,
          };
        })
      : mockProfileState.sports;

    // Mapear availability slots con active:true
    type OnboardingSlot = { dayOfWeek: number; timeFrom: string; timeTo: string };
    const mappedSlots = body['availability']
      ? (body['availability'] as OnboardingSlot[]).map((slot, i) => ({ id: `slot-${i + 1}`, ...slot, active: true }))
      : mockProfileState.availability;

    mockProfileState = {
      ...mockProfileState,
      city:         body['city']         ? (body['city'] as string)         : mockProfileState.city,
      birthdate:    body['birthdate']    ? (body['birthdate'] as string)    : mockProfileState.birthdate,
      lat:          body['lat']   != null ? (body['lat'] as number)          : mockProfileState.lat,
      lng:          body['lng']   != null ? (body['lng'] as number)          : mockProfileState.lng,
      searchRadius: body['searchRadius'] != null ? (body['searchRadius'] as number) : mockProfileState.searchRadius,
      freeSchedule: body['freeSchedule'] != null ? (body['freeSchedule'] as boolean) : mockProfileState.freeSchedule,
      sports: mappedSports,
      availability: mappedSlots,
    };
    return { message: 'Onboarding completado', user: { ...MOCK_USER, onboardingCompleted: true } };
  }
  if (method === 'GET' && url.includes('/auth/me')) {
    return MOCK_USER;
  }
  if (method === 'POST' && url.includes('/auth/logout')) {
    return null;
  }
  if (method === 'POST' && url.includes('/auth/forgot-password')) {
    return null;
  }
  if (method === 'POST' && url.includes('/auth/reset-password')) {
    return null;
  }
  if (method === 'POST' && url.includes('/auth/refresh')) {
    return { user: MOCK_USER, ...MOCK_TOKENS };
  }

  // Profile
  if (method === 'GET' && url.includes('/profile/me/rank')) {
    return MOCK_RANK;
  }
  if (method === 'GET' && url.includes('/profile/me/activity/weekly')) {
    return MOCK_WEEKLY_ACTIVITY;
  }
  if (method === 'GET' && url.includes('/profile/me/activity/recent')) {
    return MOCK_RECENT_ACTIVITY;
  }
  if (method === 'POST' && url.includes('/profile/me/badges/evaluate')) {
    return mockProfileState.badges;
  }
  if (method === 'GET' && url.includes('/profile/me/notification-preferences')) {
    return MOCK_NOTIFICATION_PREFERENCES;
  }
  if (method === 'PATCH' && url.includes('/profile/me/notification-preferences')) {
    return { ...MOCK_NOTIFICATION_PREFERENCES, ...(req.body as object) };
  }
  if (method === 'PUT' && url.includes('/profile/me/availability')) {
    const body = req.body as { slots: typeof MOCK_PROFILE.availability };
    mockProfileState = { ...mockProfileState, availability: body.slots };
    return mockProfileState.availability;
  }
  if (method === 'GET' && url.includes('/profile/me')) {
    return mockProfileState;
  }
  if (method === 'PATCH' && url.includes('/profile/me')) {
    mockProfileState = { ...mockProfileState, ...(req.body as object) };
    return mockProfileState;
  }

  // Sports
  if (method === 'GET' && url.includes('/sports')) {
    return MOCK_SPORTS;
  }

  return undefined; // no interceptar
}

// ─── Interceptor ──────────────────────────────────────────────────────────────

export const mockApiInterceptor: HttpInterceptorFn = (req, _next) => {
  const body = getMockResponse(req);

  if (body === undefined) {
    // Endpoint no mockeado: dejar pasar la petición real
    return _next(req);
  }

  return of(new HttpResponse({ status: 200, body })).pipe(delay(300));
};
