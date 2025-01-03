import { HttpClient } from '@angular/common/http';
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
  private tokenKey = 'authToken';

  private http = inject(HttpClient);
  private router = inject(Router);

  signIn(credentials: { email: string; password: string; Username: string; MemberTypeAlias: string; }): Observable<any> {
    return this.http.post(this.apiUrl, credentials);
  }

  registerNewUser(user: any): Observable<any> {
    return this.http.post(this.registerUrl, user);
  }

  logout(): void {
    this.clearToken();
    this.router.navigate(['/sign-IN']);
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

  clearToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}

