import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { HeaderComponent } from "../shared/header/header.component";
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ToastServiceService } from '../services/toast-service.service';
import { GoogleAuthService } from '../services/google-auth.service';
import { LanguageService } from '../services/language-service.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-registration-page',
  imports: [HeaderComponent, FormsModule, CommonModule, TranslateModule],
  templateUrl: './registration-page.component.html',
  styleUrl: './registration-page.component.scss'
})
export class RegistrationPageComponent implements OnInit, OnDestroy {
  isSectionVisible = false;
  errorMessage: string = '';
  currentLanguage: string = 'en-US';
  user = {
    Email: '',
    Password: '',
    Name: '',
    IsAdmin: false
  };

  private subscriptions: Subscription = new Subscription();

  constructor(
    private _authService: AuthService,
    private _router: Router,
    private _toastService: ToastServiceService,
    private _googleAuthService: GoogleAuthService,
    private _languageService: LanguageService,
  ) { }

  ngOnInit() {
    this.selectComponentLanguage();
  }

  ngAfterViewInit() {
    this._googleAuthService.initGoogleButton('google-signin-button')
      .catch(error => console.error('Google script failed to load:', error));
  }

  selectComponentLanguage():void {
    this.subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  newUserRegistration(): void {
    if (!this.user.Email || !this.user.Password || !this.user.Name) {
      this.errorMessage = "signup.error_completeAll";
      return;
    }

    if (this.user.Password.length < 10) {
      this.errorMessage = "signup.error_password_length";
      return;
    }

    this.subscriptions.add(
      this._authService.registerNewUser(this.user).subscribe({
        next: (response) => {
          if (response?.success) {
            this._toastService.showToast('toastMessages.registration.success', 'success');
            this._router.navigate([`/${this.currentLanguage}/home`]);
          } else {
            const errorMessage = response?.message || 'toastMessages.configurationUI.error';
            this._toastService.showToast(errorMessage, 'error');
          }
        },
        error: () => {
          this._toastService.showToast('toastMessages.registration.error', 'error');
        },
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }
}