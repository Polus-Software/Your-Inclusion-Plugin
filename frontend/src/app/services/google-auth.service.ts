import { HttpClient } from '@angular/common/http';
import { Injectable, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { SharedServicesService } from './shared-services.service';
import { SpinnerServicesService } from './spinner-services.service';
import { ToastServiceService } from './toast-service.service';
import { AuthService } from './auth.service';
import { Subscription } from 'rxjs';
import apis from '../../../public/assets/api.config';
import { DataService } from './data.service.service';
import { environment } from '../../environments/environment';


declare global {
  interface Window {
    google: any;
  }
}

interface GoogleLoginResponse {
  token: string;
}

@Injectable({
  providedIn: 'root'
})

export class GoogleAuthService implements OnDestroy {
  private BASE_URL = apis.BASE_URL;
  googleLoginAPI = this.BASE_URL + '/api/user/googleLogin';
  private clientId = environment.googleClientId;

$subscriptions: Subscription = new Subscription();

  constructor(
    private _http: HttpClient,
    private _authService: AuthService,
    private _router: Router,
    private _sharedServices: SharedServicesService,
    private _toastService: ToastServiceService,
    private _dataService: DataService

  ) { }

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
    const credential = {
      GoogleToken: response.credential
    };

    this.$subscriptions.add(
      this._http.post<GoogleLoginResponse>(this.googleLoginAPI, credential).subscribe({
        next: (res: GoogleLoginResponse) => {
          const token = res.token;
          this._authService.saveToken(token);
          this._router.navigate(['/my-orders']);
          this.getUserProfile();
        },
        error: (err) => {
          this._toastService.showToast('toastMessages.googleLogin.error', 'error');
          console.error('Login failed:', err);
        }
      })
    );
  }

  getUserProfile(): void {
    this.$subscriptions.add(
      this._dataService.getUserProfile().subscribe({
        next: (response) => {
          if (response?.success) {
            this._sharedServices.setUserProfile(response.data);
          } else {
            const errorMessage = response?.message || 'toastMessages.googleLogin.error';
            this._toastService.showToast(errorMessage, 'error');
          }
        },
        error: () => {
          this._toastService.showToast('toastMessages.googleLogin.error', 'error');
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.$subscriptions.unsubscribe();
  }
}
