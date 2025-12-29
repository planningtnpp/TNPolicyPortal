import { HttpInterceptorFn } from '@angular/common/http';

export const AuthTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('tnppAuthToken');

  if (!token) {
    return next(req);
  }

  // Add token to requests that need authentication (admin, insert, update, delete)
  const needsAuth = req.url.includes('/admin')
  if (!needsAuth) {
    return next(req);
  }

  // Clone the request and add the Authorization header with Bearer token
  const authReq = req.clone({
    setHeaders: { 
      Authorization: `Bearer ${token}`
    }
  });

  return next(authReq);
};
