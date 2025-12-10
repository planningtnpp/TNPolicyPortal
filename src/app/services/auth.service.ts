import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs/operators';

interface LoginResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    name: string;
  };
  token?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _show$ = new BehaviorSubject<boolean>(false);
  readonly show$ = this._show$.asObservable();

  private _isAuthenticated$ = new BehaviorSubject<boolean>(false);
  readonly isAuthenticated$ = this._isAuthenticated$.asObservable();

  private _currentUser$ = new BehaviorSubject<any>(null);
  readonly currentUser$ = this._currentUser$.asObservable();

  openCreateUserDialog$ = new BehaviorSubject<boolean>(false);

  private apiUrl = 'http://ec2-13-51-167-150.eu-north-1.compute.amazonaws.com:8080/tnpp/verifyUser';
  private createUserUrl = 'http://ec2-13-51-167-150.eu-north-1.compute.amazonaws.com:8080/tnpp/createUser';

  constructor(private http: HttpClient) {
    // Check if user is already authenticated on service initialization
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser && storedUser !== 'undefined' && storedUser.trim() !== '') {
      try {
        const parsedUser = JSON.parse(storedUser);
        this._currentUser$.next(parsedUser);
        this._isAuthenticated$.next(true);
      } catch (e) {
        // Invalid JSON, clear the storage
        localStorage.removeItem('currentUser');
      }
    }
  }

  open() { this._show$.next(true); }
  close() { this._show$.next(false); }
  toggle() { this._show$.next(!this._show$.getValue()); }

  /**
   * Login with userId and password
   */
  login(userId: string, passWord: string): Observable<any> {
    const payload = { userId, passWord };
    
    return this.http.post<LoginResponse>(this.apiUrl, payload, { observe: 'response' }).pipe(
      tap(httpResponse => {
        const response = httpResponse.body;
        if (httpResponse.status === 200 && response) {
          // Create user object - use response.user if available, otherwise create from userId
          const userObject = response.user || { 
            email: userId,
            id: userId,
            userId: userId
          };
          
          // Store user details in localStorage
          localStorage.setItem('currentUser', JSON.stringify(userObject));
          if (response.token) {
            localStorage.setItem('authToken', response.token);
          }
          
          // Update state
          this._currentUser$.next(userObject);
          this._isAuthenticated$.next(true);
        }
      })
    );
  }

  /**
   * Create new user
   */
  createUser(userId: string, passWord: string): Observable<any> {
    const payload = { userId, passWord };
    
    return this.http.post<LoginResponse>(this.createUserUrl, payload, { observe: 'response' }).pipe(
      tap(httpResponse => {
        const response = httpResponse.body;
        if (httpResponse.status === 200 && response && response.success) {
          // Create user object - use response.user if available, otherwise create from userId
          const userObject = response.user || {
            email: userId,
            id: userId,
            userId: userId
          };
          
          // Store user details in localStorage
          localStorage.setItem('currentUser', JSON.stringify(userObject));
          if (response.token) {
            localStorage.setItem('authToken', response.token);
          }
          
          // Update state
          this._currentUser$.next(userObject);
          this._isAuthenticated$.next(true);
        }
      })
    );
  }

  /**
   * Logout user
   */
  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    this._currentUser$.next(null);
    this._isAuthenticated$.next(false);
    this._show$.next(false);
  }

  /**
   * Get current authentication status
   */
  isAuthenticated(): boolean {
    return this._isAuthenticated$.getValue();
  }

  /**
   * Get current user
   */
  getCurrentUser(): any {
    return this._currentUser$.getValue();
  }
}
