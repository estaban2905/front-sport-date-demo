import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { map } from 'rxjs/operators';

interface WrappedResponse {
  success: boolean;
  data: unknown;
  timestamp: string;
}

function isWrapped(body: unknown): body is WrappedResponse {
  return (
    body !== null &&
    typeof body === 'object' &&
    'success' in body &&
    'data' in body &&
    'timestamp' in body
  );
}

/**
 * Desenvuelve automáticamente el envelope { success, data, timestamp }
 * que aplica el ResponseInterceptor del backend NestJS.
 * Sólo actúa sobre respuestas 2xx; los errores HTTP no pasan por aquí.
 */
export const apiResponseInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    map((event) => {
      if (event instanceof HttpResponse && isWrapped(event.body)) {
        return event.clone({ body: event.body.data });
      }
      return event;
    }),
  );
};
