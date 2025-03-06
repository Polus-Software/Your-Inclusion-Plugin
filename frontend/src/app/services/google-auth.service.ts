import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { SharedServicesService } from './shared-services.service';
import { SpinnerServicesService } from './spinner-services.service';
import { ToastServiceService } from './toast-service.service';
import apis from '../../../public/assets/api.config';

declare global {
  interface Window {
    google: any;
  }
}

@Injectable({
  providedIn: 'root'
})
export class GoogleAuthService {
  private BASE_URL =   apis.BASE_URL;
  googleLoginAPI = this.BASE_URL + '/api/user/googleLogin';

  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private router = inject(Router);
  private sharedServices = inject(SharedServicesService);
  private spinnerServices = inject(SpinnerServicesService);
  private toastService = inject(ToastServiceService)


  private clientId = '403611175600-7q6abgp16ji48kbch77rqiplts4no4j4.apps.googleusercontent.com';

  constructor() { }

  private loadGoogleScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window['google']) {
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

  private handleCredentialResponse(response: any) {
    const credential = {
      "GoogleToken": response.credential
    }

    interface GoogleLoginResponse {
      token: string;
    }

    this.http.post<GoogleLoginResponse>(this.googleLoginAPI, credential).subscribe({
      next: (res: GoogleLoginResponse) => {
        this.spinnerServices.showLoading();
        const token = res.token;
        this.authService.saveToken(token);
        this.spinnerServices.hideLoading();
        this.router.navigate(['/my-orders']);
        this.getUserProfile();
      },
      error: (err) => {
        this.spinnerServices.hideLoading();
        this.toastService.showToast('toastMessages.googleLogin.error', 'error')
        console.error('Login failed:', err);
      }
    });
  }

  getUserProfile(): void {
    this.authService.getUserProfile().subscribe({
      next: (response) => {
        if (response?.success) {
          this.sharedServices.setUserProfile(response.data);
        } else {
          const errorMessage = response?.message || 'toastMessages.googleLogin.error';
          this.toastService.showToast(errorMessage, 'error');
        }
      },
      error: () => {
        this.toastService.showToast('toastMessages.googleLogin.error', 'error');
      },
    });
  }

}