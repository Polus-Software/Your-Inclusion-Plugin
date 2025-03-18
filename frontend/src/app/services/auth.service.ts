import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import apis from '../../../public/assets/api.config';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // Base API URL from configuration
  BASE_URL = apis.BASE_URL;
  
  // Endpoints related to authentication
  private apiUrl = this.BASE_URL + '/api/user/login';
  private registerUrl = this.BASE_URL + '/api/user';
  private resetPasswordUrl = this.BASE_URL + '/api/user/resetpassword';
  private forgetPasswordApi = this.BASE_URL + '/api/user/forgotpassword/';
  private changePasswordApi = this.BASE_URL + '/api/user/resetforgotpassword/';
  private refreshTokenAPI = this.BASE_URL + '/api/user/refresh';

  // Token storage keys
  private tokenKey = 'authToken';
  private refreshTokenKey = 'refreshToken';

  private http = inject(HttpClient);
  private router = inject(Router);

  /**
   * Refresh the access token using the refresh token.
   */
  refreshAccessToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      this.logout();
      return new Observable(observer => {
        observer.next(null);
        observer.complete();
      });
    }
    return this.http.post<any>(this.refreshTokenAPI, { refreshToken }).pipe(
      tap((response) => {
        if (response?.accessToken && response?.refreshToken) {
          this.saveToken(response.accessToken);
          this.saveRefreshToken(response.refreshToken);
        }
      })
    );
  }

  /**
   * Sign in with email and password.
   */
  signIn(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(this.apiUrl, credentials);
  }

  /**
   * Register a new user.
   */
  registerNewUser(user: any): Observable<any> {
    return this.http.post(this.registerUrl, user);
  }

  /**
   * Reset password for the user.
   */
  resetPassword(password: any): Observable<any> {
    return this.http.post(this.resetPasswordUrl, password);
  }

  /**
   * Request a forgot password email.
   */
  forgotPassword(email: any): Observable<any> {
    return this.http.post(this.forgetPasswordApi, email);
  }

  /**
   * Set a new password using the reset link.
   */
  createNewPassword(newPassword: any): Observable<any> {
    return this.http.post(this.changePasswordApi, newPassword);
  }

  /**
   * Logout the user and clear local storage.
   */
  logout(): void {
    const keysToRemove = ['authToken', 'userProfile', 'refreshToken'];
    keysToRemove.forEach((key) => localStorage.removeItem(key));
    const currentLanguage = localStorage.getItem('language') || 'en-US';
    this.router.navigate([`/${currentLanguage}/home`]);
  }

  /**
   * Retrieve the stored token.
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Retrieve the stored refresh token.
   */
  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }

  /**
   * Check if the user is logged in.
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
   * Save the authentication token.
   */
  saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  /**
   * Save the refresh token.
   */
  saveRefreshToken(token: string): void {
    localStorage.setItem(this.refreshTokenKey, token);
  }
}
