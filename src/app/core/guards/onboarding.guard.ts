import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, map, take } from 'rxjs/operators';

import { selectAuthState } from '../../auth/store/auth.selectors';

/**
 * Protege la ruta /auth/onboarding.
 * - Sin sesión            → /auth/login
 * - Onboarding completado → /profile
 * - Onboarding pendiente  → permite el acceso
 */
export const onboardingGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  return store.select(selectAuthState).pipe(
    filter((state) => state.sessionRestored),
    take(1),
    map((state) => {
      if (!state.user) return router.createUrlTree(['/auth/login']);
      if (state.user.onboardingCompleted) return router.createUrlTree(['/profile']);
      return true;
    }),
  );
};
