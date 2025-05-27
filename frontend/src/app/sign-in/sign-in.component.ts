import { AfterViewInit, Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { GoogleAuthService } from '../services/google-auth.service';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SharedServicesService } from '../services/shared-services.service';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { ToastServiceService } from '../services/toast-service.service';
import { Subscription } from 'rxjs';
import { DataService } from '../services/data.service.service';

@Component({
  selector: 'app-sign-in',
  imports: [HeaderComponent, FormsModule, CommonModule, TranslateModule],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss'
})
export class SignINComponent implements AfterViewInit, OnInit, OnDestroy {
  isSectionVisible = false;
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  currentLanguage: string = 'en-US';

  private $subscriptions: Subscription = new Subscription();

  constructor(
    private _googleAuthService: GoogleAuthService,
    private _authService: AuthService,
    private _router: Router,
    private _sharedServices: SharedServicesService,
    private _languageService: LanguageService,
    private _toast: ToastServiceService,
    private _dataService: DataService

  ) { }

  ngOnInit() {
    this.selectComponentLanguage();
  }

  ngAfterViewInit() {
    this._googleAuthService.initGoogleButton('google-signin-button')
      .catch(error => console.error('Google script failed to load:', error));
  }

  selectComponentLanguage(): void {
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  onLogin(): void {
    if (!this.email || !this.password) {
      this.errorMessage = "sigin_in.Error_message_enter_details";
      return;
    }

    debugger;

    const credentials = { email: this.email, password: this.password, isAdmin: false };
    this.$subscriptions.add(
      this._authService.signIn(credentials).subscribe({
        next: (response) => {
          console.log(response);
          if (response?.success) {
            const token = response?.data.token;
            const refreshToken = response.data?.refreshToken;
            this._authService.saveToken(token);
            this._authService.saveRefreshToken(refreshToken);
            this.getUserProfile();
            this._router.navigate([`/${this.currentLanguage}/home`]);
          } else {
            this.errorMessage = response?.message || "sigin_in.Error_message_failed";
          }
        },
        error: (error) => {
          this._toast.showToast("authorizationError.error", "error");
          this._router.navigate([`/${this.currentLanguage}/sign-IN`]);
        },
      })
    );
  }

  getUserProfile(): void {
    this._dataService.getUserProfile().subscribe({
      next: (response) => {
        if (response?.success) {
          this._sharedServices.setUserProfile(response.data);
        } else {
          this._toast.showToast(response?.message || "authorizationError.error", "error");
        }
      },
      error: () => {
        this._toast.showToast("authorizationError.error", "error");
      }
    });
  }

  gotoRegisterPage(): void {
    this._router.navigate([`/${this.currentLanguage}/registration-page`]);
  }

  gotoForgetPasswordPage(): void {
    this._router.navigate([`/${this.currentLanguage}/forgotpassword-email`]);
  }

  ngOnDestroy() {
    this.$subscriptions.unsubscribe();
  }
}
