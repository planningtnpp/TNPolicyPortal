import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class CorsInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Add credentials to allow cookies and auth headers for cross-origin requests
    if (request.url.includes('s3') || request.url.includes('amazonaws')) {
      request = request.clone({
        withCredentials: false, // S3 typically doesn't need credentials
        setHeaders: {
          'Access-Control-Allow-Credentials': 'true'
        }
      });
    }
    
    return next.handle(request);
  }
}
