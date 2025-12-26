  /**
   * Flag to control OTP encryption
   */
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import * as CryptoJS from 'crypto-js';
import { ENCRYPTION_CONFIG } from '../models/constants';

interface LoginResponse {
  success?: boolean;
  message: string;
  status: string;
  isPrimaryAdmin?: boolean;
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

  private apiUrl = `${environment.searchApiUrl}/verifyUser`;
  private verifyOtpUrl = `${environment.searchApiUrl}/verifyOTP`;
  private createUserUrl = `${environment.apiUrl}/createUser`;
  private ivLength = 12; // 96-bit IV for GCM
  shouldEncryptOtp: boolean = false;

  constructor(private http: HttpClient) {
    // Check if user is already authenticated on service initialization
    // First check for the newer tnppCurrentUser format
    let storedUser = localStorage.getItem('tnppCurrentUser');
    
    // Fallback to older currentUser format for backward compatibility
    if (!storedUser) {
      storedUser = localStorage.getItem('currentUser');
    }
    
    if (storedUser && storedUser !== 'undefined' && storedUser.trim() !== '') {
      try {
        const parsedUser = JSON.parse(storedUser);
        this._currentUser$.next(parsedUser);
        this._isAuthenticated$.next(true);
      } catch (e) {
        // Invalid JSON, clear the storage
        localStorage.removeItem('tnppCurrentUser');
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
  login(userId: string): Observable<any> {
    const payload = { mailId: userId };
    return this.http.post<LoginResponse>(this.apiUrl, payload, { observe: 'response' });
  }

  setUserAuthenticated(user: any, token?: string): void {
    localStorage.setItem('tnppCurrentUser', JSON.stringify(user));
    if (token) {
      localStorage.setItem('tnppAuthToken', token);
    }
    this._currentUser$.next(user);
    this._isAuthenticated$.next(true);
  }

  /**
   * Encrypt OTP using AES-GCM (Web Crypto API)
   */
  async encrypt(plainText: string, rawKey: string): Promise<string> {
    const keyData = new TextEncoder().encode(rawKey);
    if (![16, 24, 32].includes(keyData.length)) {
      throw new Error('Encryption key must be 16/24/32 bytes for AES-128/192/256');
    }

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'AES-GCM' },
      false,
      ['encrypt']
    );

    const iv = crypto.getRandomValues(new Uint8Array(this.ivLength));
    const cipherBuffer = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      new TextEncoder().encode(plainText)
    );

    const combined = new Uint8Array(iv.length + cipherBuffer.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(cipherBuffer), iv.length);

    return this.toBase64(combined);
  }

  /**
   * Convert Uint8Array to Base64
   */
  private toBase64(buffer: Uint8Array): string {
    let binary = '';
    buffer.forEach(b => (binary += String.fromCharCode(b)));
    return btoa(binary);
  }

  /**
   * Encrypt OTP using AES-GCM
   */
  private async encryptOTP(otp: string): Promise<string> {
    try {
      return await this.encrypt(otp, ENCRYPTION_CONFIG.aesKey);
    } catch (error) {
      console.error('Error encrypting OTP:', error);
      throw new Error('Failed to encrypt OTP');
    }
  }

  /**
   * Verify OTP with encryption
   */
  async verifyOTP(mailId: string, otp: string): Promise<any> {
    try {
      let otpToSend = otp;
      if (this.shouldEncryptOtp) {
        otpToSend = await this.encryptOTP(otp);
      }
      const payload = { 
        mailId: mailId,
        otp: otpToSend 
      };
      return this.http.post<any>(this.verifyOtpUrl, payload, { observe: 'response' }).toPromise();
    } catch (error) {
      console.error('Error in verifyOTP:', error);
      throw error;
    }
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
    // Clear all authentication-related storage
    localStorage.removeItem('tnppCurrentUser');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('tnppAuthToken');
    localStorage.removeItem('tnppjwtToken');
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
