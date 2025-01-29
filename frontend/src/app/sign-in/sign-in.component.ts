import { AfterViewInit, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { GoogleAuthService } from '../services/google-auth.service';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SharedServicesService } from '../services/shared-services.service';
import { SpinnerServicesService } from '../services/spinner-services.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { ToastServiceService } from '../services/toast-service.service';

@Component({
  selector: 'app-sign-in',
  imports: [HeaderComponent, FormsModule, CommonModule, TranslateModule],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss'
})
export class SignINComponent implements AfterViewInit, OnInit {
  isSectionVisible = false;
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  currentLanguage: string = 'en-US';


  private googleAuthService = inject(GoogleAuthService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private sharedServices = inject(SharedServicesService);
  private spinnerServices = inject(SpinnerServicesService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);
  private toast = inject(ToastServiceService);


  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }

  ngAfterViewInit() {
    this.googleAuthService.initGoogleButton('google-signin-button')
      .catch(error => console.error('Google script failed to load:', error));
  }

  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = "sigin_in.Error_message_enter_details";
      return;
    }

    const credentials = { email: this.email, password: this.password, isAdmin: false };
    this.spinnerServices.showLoading();

    this.authService.signIn(credentials).subscribe({
      next: (response) => {        
        if (response?.success) {
          const token = response?.data.token;
          const refreshToken = response.data?.refreshToken;
          this.authService.saveToken(token);
          this.authService.saveRefreshToken(refreshToken);
          this.getUserProfile();
          setTimeout(() => {
            this.spinnerServices.hideLoading();
            this.router.navigate([`/${this.currentLanguage}/my-orders`]);
          }, 500);
        } else {
          this.spinnerServices.hideLoading();
          this.errorMessage = response?.message || "sigin_in.Error_message_failed";
        }
      },
      error: (error) => {
        this.spinnerServices.hideLoading();
        this.toast.showToast("authorizationError.error", "error");
        this.router.navigate([`/${this.currentLanguage}/sign-IN`]);
      },
    });
  }

  getUserProfile() {
    this.authService.getUserProfile().subscribe({
      next: (response) => {
        if (response?.success) {
          this.sharedServices.setUserProfile(response.data);
        } else {
          this.toast.showToast(response?.message || "authorizationError.error", "error");
        }
      },
      error: () => {
        this.toast.showToast("authorizationError.error", "error");
      }
    });
  }

  gotoRegisterPage() {
    this.router.navigate([`/${this.currentLanguage}/registration-page`])
  }

  gotoForgetPasswordPage() {
    this.router.navigate([`/${this.currentLanguage}/forgotpassword-email`])
  }
}
