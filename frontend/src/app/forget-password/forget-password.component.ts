import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ToastServiceService } from '../services/toast-service.service';
import { Router } from '@angular/router';
import { SpinnerServicesService } from '../services/spinner-services.service';
import { HeaderComponent } from "../shared/header/header.component";
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';

@Component({
  selector: 'app-forget-password',
  imports: [FormsModule, HeaderComponent, TranslateModule],
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss']
})
export class ForgetPasswordComponent implements OnInit {

  private authservice = inject(AuthService);
  private toastService = inject(ToastServiceService);
  private router = inject(Router);
  private spinnerServices = inject(SpinnerServicesService);
  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });
  }

  currentLanguage = localStorage.getItem('language') || 'en-US';

  email: string = '';
  userEmail: any = {
    "Email": ""
  }
  emailPattern: string = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$';

  onSubmit(): void {
    if (this.email && this.validateEmail(this.email)) {
      this.spinnerServices.showLoading();

      this.userEmail.Email = this.email;

      this.authservice.forgotPassword(this.userEmail).subscribe({
        next: (response) => {
          if (response?.success) {
            this.toastService.showToast("toastMessages.forgetPassword.success", "success");
            this.router.navigate([`/${this.currentLanguage}/sign-IN`]);
          } else {
            const errorMessage = response?.message || "toastMessages.forgetPassword.error";
            this.toastService.showToast(errorMessage, "error");
          }
          this.spinnerServices.hideLoading();
        },
        error: () => {
          this.toastService.showToast("toastMessages.forgetPassword.error", "error");
          this.spinnerServices.hideLoading();
        },
      });
    } else {
      this.toastService.showToast("toastMessages.forgetPassword.invalid", "error");
    }
  }

  validateEmail(email: string): boolean {
    const regex = new RegExp(this.emailPattern);
    return regex.test(email);
  }
}
