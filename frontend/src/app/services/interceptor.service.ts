import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { Observable, of } from 'rxjs';
import { catchError, switchMap, throwError } from 'rxjs';

export const interceptorFn: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const authService = inject(AuthService);
  const token = authService.getToken();
  const currentLanguage = localStorage.getItem('language') || 'en-US';

  // Add headers to request
  const modifiedRequest = req.clone({
    setHeaders: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Accept-Language': currentLanguage,
      'Content-Type': 'application/json',
    },
  });

  // Handle request and check for token validity
  return next(modifiedRequest).pipe(
    catchError((error) => {
      if (error.status === 401) {
        // If unauthorized, attempt token refresh
        return authService.refreshAccessToken().pipe(
          switchMap((response) => {
            if (response?.success) {
              // Save the new tokens
              authService.saveToken(response.data.token);
              authService.saveRefreshToken(response.data.refreshToken);

              // Retry the original request with the new token
              const retriedRequest = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${response.data.token}`,
                  'Accept-Language': currentLanguage,
                  'Content-Type': 'application/json',
                },
              });
              return next(retriedRequest);
            }
            return throwError(() => new Error('Failed to refresh token'));
          }),
          catchError(() => {
            // Handle refresh failure
            authService.logout();
            return throwError(() => new Error('Unauthorized'));
          })
        );
      }

      // Pass other errors through
      return throwError(() => error);
    })
  );
};
