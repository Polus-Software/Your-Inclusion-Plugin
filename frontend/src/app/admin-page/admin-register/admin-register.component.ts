import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ToastServiceService } from '../../services/toast-service.service';
import { GoogleAuthService } from '../../services/google-auth.service';
import { SpinnerServicesService } from '../../services/spinner-services.service';
import { LanguageService } from '../../services/language-service.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { HeaderComponent } from '../../shared/header/header.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-register',
  imports: [HeaderComponent, FormsModule, CommonModule, TranslateModule],
  templateUrl: './admin-register.component.html',
  styleUrl: './admin-register.component.scss'
})
export class AdminRegisterComponent implements OnInit {

  isSectionVisible = false;
  errorMessage: string = '';
  currentLanguage: string = 'en-US';


  user = {
    Email: '',
    Password: '',
    Name: '',
    IsAdmin: false
  };

  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastServiceService);
  private googleAuthService = inject(GoogleAuthService);
  private spinnerServices = inject(SpinnerServicesService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);

  ngOnInit(): void {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });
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

    this.spinnerServices.showLoading();

    this.authService.registerNewUser(this.user).subscribe({
      next: (response) => {
        if (response?.success) {
          this.spinnerServices.hideLoading();
          this.toastService.showToast('toastMessages.registration.success', 'success');
          this.router.navigate([`/${this.currentLanguage}/home`]);
        } else {
          this.spinnerServices.hideLoading();
          const errorMessage = response?.message || 'toastMessages.configurationUI.error';
          this.toastService.showToast(errorMessage, 'error');
        }
      },
      error: () => {
        this.spinnerServices.hideLoading();
        this.toastService.showToast('toastMessages.registration.error', 'error');
      },
    });
  }

}
