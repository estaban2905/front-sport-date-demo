import { ApplicationConfig, provideBrowserGlobalErrorListeners, isDevMode } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { authReducer } from './auth/store/auth.reducer';
import { AuthEffects } from './auth/store/auth.effects';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { mockApiInterceptor } from './core/interceptors/mock-api.interceptor';
import { apiResponseInterceptor } from './core/interceptors/api-response.interceptor';
import { profileReducer } from './profile/store/profile.reducer';
import { ProfileEffects } from './profile/store/profile.effects';
import { environment } from '../environments/environment';

// apiResponseInterceptor va primero para desenvuelver { success, data, timestamp } antes de que
// los demás interceptores o servicios lean el cuerpo de la respuesta.
const interceptors = environment.useMocks
  ? [mockApiInterceptor, apiResponseInterceptor, authInterceptor]
  : [apiResponseInterceptor, authInterceptor];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors(interceptors)),
    provideAnimationsAsync(),
    provideStore({ auth: authReducer, profile: profileReducer }),
    provideEffects([AuthEffects, ProfileEffects]),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
  ],
};
