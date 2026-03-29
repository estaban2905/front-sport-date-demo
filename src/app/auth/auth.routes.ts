import { Routes } from '@angular/router';
import { guestGuard } from '../core/guards/guest.guard';
import { onboardingGuard } from '../core/guards/onboarding.guard';

export const authRoutes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./login/login.component').then((m) => m.LoginComponent),
    title: 'Iniciar sesión — SportDate',
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./register/register.component').then((m) => m.RegisterComponent),
    title: 'Crear cuenta — SportDate',
  },
  {
    path: 'onboarding',
    canActivate: [onboardingGuard],
    loadComponent: () =>
      import('./onboarding/onboarding.component').then((m) => m.OnboardingComponent),
    title: 'Completa tu perfil — SportDate',
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent),
    title: 'Recuperar contraseña — SportDate',
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./reset-password/reset-password.component').then((m) => m.ResetPasswordComponent),
    title: 'Nueva contraseña — SportDate',
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];
