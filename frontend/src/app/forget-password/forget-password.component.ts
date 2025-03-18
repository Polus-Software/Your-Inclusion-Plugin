import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ToastServiceService } from '../services/toast-service.service';
import { Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-forget-password',
  imports: [FormsModule, HeaderComponent, TranslateModule],
  templateUrl: './forget-password.component.html',
  styleUrl: './forget-password.component.scss'
})
export class ForgetPasswordComponent implements OnInit, OnDestroy {

  constructor(
    private _authservice: AuthService,
    private _toastService: ToastServiceService,
    private _router: Router,
    private _languageService: LanguageService
  ) { }

  private $subscriptions: Subscription = new Subscription();

  currentLanguage: string = localStorage.getItem('language') || 'en-US';

  email: string = '';
  userEmail: { Email: string } = { Email: "" };
  emailPattern: string = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,4}$';

  ngOnInit() {
    this.selectComponentLanguage();
  }

  ngOnDestroy() {
    this.$subscriptions.unsubscribe();
  }

  selectComponentLanguage() {
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  onSubmit(): void {
    if (this.email && this.validateEmail(this.email)) {
      this.userEmail.Email = this.email;

      this.$subscriptions.add(
        this._authservice.forgotPassword(this.userEmail).subscribe({
          next: (response) => {
            if (response?.success) {
              this._toastService.showToast("toastMessages.forgetPassword.success", "success");
              this._router.navigate([`/${this.currentLanguage}/sign-IN`]);
            } else {
              const errorMessage = response?.message || "toastMessages.forgetPassword.error";
              this._toastService.showToast(errorMessage, "error");
            }
          },
          error: () => {
            this._toastService.showToast("toastMessages.forgetPassword.error", "error");
          },
        })
      );
    } else {
      this._toastService.showToast("toastMessages.forgetPassword.invalid", "error");
    }
  }

  validateEmail(email: string): boolean {
    const regex = new RegExp(this.emailPattern);
    return regex.test(email);
  }
}