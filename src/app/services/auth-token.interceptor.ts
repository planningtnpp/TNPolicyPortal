import { Injectable } from '@angular/core';
import {
  HttpEvent, HttpHandler, HttpInterceptor, HttpRequest
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable()
export class AuthTokenInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('tnppjwtToken');
    
    if (!token) {
      return next.handle(req);
    }

    // Add token to requests that need authentication (admin, insert, update, delete)
    const needsAuth = req.url.includes('/admin') ||
                      req.url.includes('/insertBestPractices') || 
                      req.url.includes('/updateBestPractices') ||
                      req.url.includes('/deleteBestPractices') ||
                      req.url.includes('/insertPolicy') || 
                      req.url.includes('/updatePolicy') ||
                      req.url.includes('/deletePolicy') ||
                      req.url.includes('/insertData') || 
                      req.url.includes('/updateData') ||
                      req.url.includes('/deleteData');

    if (!needsAuth) {
      return next.handle(req);
    }

    // Clone the request and add the Authorization header with Bearer token
    const authReq = req.clone({
      setHeaders: { 
        Authorization: `Bearer ${token}`
      }
    });

    return next.handle(authReq);
  }
}
