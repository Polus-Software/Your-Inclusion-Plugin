import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of, tap } from 'rxjs';
import { AuthService } from './auth.service';
import { GoogleAuthService } from './google-auth.service';

@Injectable({
  providedIn: 'root'
})

export class ConfigService {
  config: any; 
  constructor(private http: HttpClient, private authService: AuthService, private googleAuthService: GoogleAuthService) {}
  loadConfig(): Observable<any> {
    return this.http.get('/assets/app-config.json').pipe(
      tap((data) => {
        this.config = data;
        this.configureAPI();
      }),
      catchError((error) => {
        console.error('Failed to load config:', error);
        return of({});
      })
    );
  }
  getConfig() {
    return this.config;
  }

  getConfigValue(key: string): any {
    return this.config[key] || null; // Return value or null if key doesn't exist
  }

  configureAPI(){
    this.authService.BASE_URL = this.getConfigValue('BASE_URL'); 
    this.authService.apiUrl =  this.authService.BASE_URL + this.getConfigValue('apiUrl'); 
    this.authService.registerUrl = this.authService.BASE_URL + this.getConfigValue('registerUrl'); 
    this.authService.getLanguage = this.authService.BASE_URL + this.getConfigValue('getLanguage'); 
    this.authService.getPayment = this.authService.BASE_URL + this.getConfigValue('getPayment'); 
    this.authService.pluginDetails = this.authService.BASE_URL + this.getConfigValue('pluginDetails'); 
    this.authService.pluginDetailsGet = this.authService.BASE_URL + this.getConfigValue('pluginDetailsGet'); 
    this.authService.userProfile = this.authService.BASE_URL + this.getConfigValue('userProfile'); 
    this.authService.resetPasswordUrl = this.authService.BASE_URL + this.getConfigValue('resetPasswordUrl'); 
    this.authService.configurationDetails = this.authService.BASE_URL + this.getConfigValue('configurationDetails'); 
    this.authService.forgetPasswordApi = this.authService.BASE_URL + this.getConfigValue('forgetPasswordApi'); 
    this.authService.changePasswordApi = this.authService.BASE_URL + this.getConfigValue('changePasswordApi'); 
    this.authService.paymentPost = this.authService.BASE_URL + this.getConfigValue('paymentPost'); 
    this.authService.assistance = this.authService.BASE_URL + this.getConfigValue('assistance'); 
    this.authService.refreshTokenAPI = this.authService.BASE_URL + this.getConfigValue('refreshTokenAPI'); 
    this.authService.invoiceBaseURL = this.authService.BASE_URL + this.getConfigValue('invoiceBaseURL'); 
    this.authService.pluginsPerMonth = this.authService.BASE_URL + this.getConfigValue('pluginsPerMonth'); 
    this.authService.paymentsPerMonth = this.authService.BASE_URL + this.getConfigValue('paymentsPerMonth'); 
    this.authService.adminPluginDetails = this.authService.BASE_URL + this.getConfigValue('adminPluginDetails'); 
    this.authService.adminCounts = this.authService.BASE_URL + this.getConfigValue('adminCounts'); 
    this.authService.adminPayments = this.authService.BASE_URL + this.getConfigValue('adminPayments'); 
    this.googleAuthService.googleLoginAPI = this.authService.BASE_URL + this.getConfigValue('googleLoginAPI'); 
  }
}
