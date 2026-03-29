import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./home/home-layout.component').then((m) => m.HomeLayoutComponent),
    children: [
      {
        path: 'profile',
        loadChildren: () => import('./profile/profile.routes').then((m) => m.profileRoutes),
      },
      {
        path: '',
        redirectTo: 'profile',
        pathMatch: 'full',
      },
      // Rutas futuras: matches, events, ranking, settings
      { path: '**', redirectTo: 'profile' },
    ],
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
