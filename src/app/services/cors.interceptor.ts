import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class CorsInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Check if this is a cross-origin request to the API
    if (request.url.includes('ec2-13-51-167-150.eu-north-1.compute.amazonaws.com') || 
        request.url.includes('localhost:8080')) {
      // Clone the request and add CORS-related headers
      request = request.clone({
        withCredentials: true,
        setHeaders: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        }
      });
    }

    // Handle S3 and other AWS services
    if (request.url.includes('s3') || request.url.includes('amazonaws')) {
      request = request.clone({
        withCredentials: false,
        setHeaders: {
          'Content-Type': 'application/json'
        }
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Log CORS errors with more details
        if (error.status === 0) {
          console.error('CORS Error:', {
            url: request.url,
            method: request.method,
            message: error.message,
            statusText: error.statusText
          });
        }
        return throwError(() => error);
      })
    );
  }
}
