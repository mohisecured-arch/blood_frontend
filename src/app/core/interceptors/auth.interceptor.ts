import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.accessToken();

  const isAuthEndpoint =
    req.url.includes('/auth/otp/') ||
    req.url.includes('/auth/admin/login') ||
    req.url.includes('/auth/donor/login') ||
    req.url.includes('/auth/refresh');

  const skipRefreshOn401 =
    isAuthEndpoint || req.url.includes('/auth/change-password');

  const authReq =
    token && !isAuthEndpoint
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !skipRefreshOn401 &&
        token
      ) {
        return authService.refresh().pipe(
          switchMap((refreshed) => {
            if (!refreshed?.accessToken) {
              return throwError(() => error);
            }
            const retried = req.clone({
              setHeaders: {
                Authorization: `Bearer ${refreshed.accessToken}`,
              },
            });
            return next(retried);
          }),
        );
      }
      return throwError(() => error);
    }),
  );
};
