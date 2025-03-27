import { HttpClient } from '@angular/common/http';
import { Injectable, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SharedServicesService } from './shared-services.service';
import { ToastServiceService } from './toast-service.service';
import { AuthService } from './auth.service';
import { catchError, Observable, Subscription, tap, throwError } from 'rxjs';
import apis from '../../../public/assets/api.config';
import { DataService } from './data.service.service';
import { environment } from '../../environments/environment';
import { LanguageService } from './language-service.service';


declare global {
  interface Window {
    google: any;
  }
}

interface GoogleLoginResponse {
  success: boolean
  data: googleLoginData
  message: string
}

interface googleLoginData {
  token: string
  refreshToken: any
  success: boolean
}


@Injectable({
  providedIn: 'root'
})

export class GoogleAuthService implements OnInit, OnDestroy {
  private BASE_URL = apis.BASE_URL;
  googleLoginAPI = this.BASE_URL + '/api/user/googleLogin';
  private clientId = environment.googleClientId;
  currentLanguage: string = 'en-US';


  $subscriptions: Subscription = new Subscription();

  constructor(
    private _http: HttpClient,
    private _authService: AuthService,
    private _router: Router,
    private _sharedServices: SharedServicesService,
    private _toastService: ToastServiceService,
    private _dataService: DataService,
    private _languageService: LanguageService,
  ) { }
  ngOnInit(): void {
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
    console.log(this.currentLanguage);

  }

  private loadGoogleScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.google) {
        resolve();
      } else {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = (error) => reject(error);
        document.head.appendChild(script);
      }
    });
  }

  private initializeGoogleSignIn(): void {
    window.google.accounts.id.initialize({
      client_id: this.clientId,
      callback: (response: any) => this.handleCredentialResponse(response),
    });
  }

  initGoogleButton(elementId: string): Promise<void> {
    return this.loadGoogleScript().then(() => {
      this.initializeGoogleSignIn();
      window.google.accounts.id.renderButton(
        document.getElementById(elementId),
        { theme: 'outline', size: 'large' }
      );
    });
  }

  private handleCredentialResponse(response: any): void {
    const credential = { GoogleToken: response.credential };

    this.$subscriptions.add(
      this._http.post<GoogleLoginResponse>(this.googleLoginAPI, credential).subscribe({
        
        next: (res: GoogleLoginResponse) => {
          if (!res || !res.success) {
            const errorMessage = res?.message || 'authorizationError.error';
            this._toastService.showToast(errorMessage, 'error');
            return;
          }
          const token = res.data.token;
          this._authService.saveToken(token);

          this.$subscriptions.add(
            this.getUserProfile().subscribe({
              next: () => {                
                this._router.navigate([`/${this.currentLanguage}/my-orders`]);
              },
              error: () => {
                this._toastService.showToast('toastMessages.googleLogin.error', 'error');
              }
            })
          );
        },
        error: (err) => {
          this._toastService.showToast('toastMessages.googleLogin.error', 'error');
        }
      })
    );
  }

  getUserProfile(): Observable<any> {
    return this._dataService.getUserProfile().pipe(
      tap((response) => {
        if (response?.success) {
          this._sharedServices.setUserProfile(response.data);
        } else {
          const errorMessage = response?.message || 'toastMessages.googleLogin.error';
          this._toastService.showToast(errorMessage, 'error');
        }
      }),
      catchError((error) => {
        this._toastService.showToast('toastMessages.googleLogin.error', 'error');
        return throwError(() => error);
      })
    );
  }

  ngOnDestroy(): void {
    this.$subscriptions.unsubscribe();
  }
}
