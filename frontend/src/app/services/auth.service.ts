import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'api/user/login';
  private registerUrl = '/api/user';
  private getLanguage = '/api/Language/';
  private getpayment = '/api/paymentPeriod';
  private pluginDetails = '/api/PluginDetail'
  private userProfile = 'api/user';

  private tokenKey = 'authToken';

  private http = inject(HttpClient);
  private router = inject(Router);

  signIn(credentials: { email: string; password: string; }): Observable<any> {
    return this.http.post(this.apiUrl, credentials);
  }

  registerNewUser(user: any): Observable<any> {
    return this.http.post(this.registerUrl, user);
  }

  savePluginDetails(pluginDetails: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.getToken()}`
    });

    return this.http.post(this.pluginDetails, pluginDetails, { headers });
  }

  logout(): void {
    this.clearlocalStorageData();
    this.router.navigate(['']);
  }

  getUserProfile() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.getToken()}`
    });

    return this.http.get(this.userProfile, { headers });
  }

  getuserLanguage() {
    return this.http.get(this.getLanguage);
  }

  getpaymentPeriod() {
    return this.http.get(this.getpayment);
  }

  saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  clearlocalStorageData(): void {
    localStorage.clear();
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}

