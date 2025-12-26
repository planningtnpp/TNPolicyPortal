import { HttpInterceptorFn } from '@angular/common/http';

export const AuthTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('tnppAuthToken');
  console.log('[AuthTokenInterceptor] Intercepting:', req.url);

  if (!token) {
    console.log('[AuthTokenInterceptor] No token found, passing request through.');
    return next(req);
  }

  // Add token to requests that need authentication (admin, insert, update, delete)
  const needsAuth = req.url.includes('/admin')
  if (!needsAuth) {
    console.log('[AuthTokenInterceptor] Request does not need auth:', req.url);
    return next(req);
  }

  // Clone the request and add the Authorization header with Bearer token
  console.log('[AuthTokenInterceptor] Adding Authorization header to:', req.url);
  const authReq = req.clone({
    setHeaders: { 
      Authorization: `Bearer ${token}`
    }
  });

  return next(authReq);
};
