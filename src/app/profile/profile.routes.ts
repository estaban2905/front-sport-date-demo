import { Routes } from '@angular/router';

export const profileRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./profile-page/profile-page.component').then((m) => m.ProfilePageComponent),
  },
  {
    path: 'edit',
    loadComponent: () =>
      import('./profile-edit/profile-edit.component').then((m) => m.ProfileEditComponent),
  },
  {
    path: 'preferences',
    loadComponent: () =>
      import('./profile-preferences/profile-preferences.component').then(
        (m) => m.ProfilePreferencesComponent,
      ),
  },
  {
    path: 'availability',
    loadComponent: () =>
      import('./availability-form/availability-form.component').then(
        (m) => m.AvailabilityFormComponent,
      ),
  },
  {
    path: 'sports',
    loadComponent: () =>
      import('./sports-edit/sports-edit.component').then((m) => m.SportsEditComponent),
  },
  {
    path: 'location',
    loadComponent: () =>
      import('./profile-location/profile-location.component').then((m) => m.ProfileLocationComponent),
  },
];
