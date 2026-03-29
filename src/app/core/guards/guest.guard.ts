import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, map, take } from 'rxjs/operators';

import { selectAuthState } from '../../auth/store/auth.selectors';

/**
 * Protege rutas de invitado (/auth/login, /auth/register).
 * Si el usuario ya está autenticado, redirige al destino correcto
 * en lugar de mostrar de nuevo el formulario.
 */
export const guestGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  return store.select(selectAuthState).pipe(
    filter((state) => state.sessionRestored),
    take(1),
    map((state) => {
      if (!state.user) return true;
      const target = state.user.onboardingCompleted ? '/profile' : '/auth/onboarding';
      return router.createUrlTree([target]);
    }),
  );
};
