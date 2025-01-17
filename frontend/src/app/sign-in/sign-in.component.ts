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
  currentLanguage: string = 'en';


  private googleAuthService = inject(GoogleAuthService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private sharedServices = inject(SharedServicesService);
  private spinnerServices = inject(SpinnerServicesService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);


  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en';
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
    const credentials = { email: this.email, password: this.password };
    this.spinnerServices.showLoading();
    this.authService.signIn(credentials).subscribe({
      next: (response) => {
        const token = response.token;
        this.authService.saveToken(token);
        this.getuserProfile();
        this.spinnerServices.hideLoading();
        this.router.navigate([`/${this.currentLanguage}/my-orders`])

      },
      error: (error) => {
        this.errorMessage = "sigin_in.Error_message_failed";
        this.spinnerServices.hideLoading();
      },
    });
  }

  getuserProfile() {
    this.authService.getUserProfile().subscribe((response) => {
      this.sharedServices.setUserProfile(response);
    }, (error) => {
      console.log("Error in getting user profile", error);

    });
  }
  gotoRegisterPage() {
    this.router.navigate([`/${this.currentLanguage}/registration-page`])
  }
  gotoForgetPasswordPage() {
    this.router.navigate([`/${this.currentLanguage}/forgotpassword-email`])
  }
}
