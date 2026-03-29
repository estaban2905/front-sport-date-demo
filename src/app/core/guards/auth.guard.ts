import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, map, take } from 'rxjs/operators';

import { selectAuthState } from '../../auth/store/auth.selectors';

/**
 * Protege rutas que requieren autenticación.
 * Espera a que `restoreSession` se resuelva antes de decidir,
 * evitando el race condition entre el arranque de la app y la navegación.
 */
export const authGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  return store.select(selectAuthState).pipe(
    filter((state) => state.sessionRestored),
    take(1),
    map((state) =>
      state.user ? true : router.createUrlTree(['/auth/login']),
    ),
  );
};
