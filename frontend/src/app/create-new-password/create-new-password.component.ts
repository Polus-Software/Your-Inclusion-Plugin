import { CommonModule } from '@angular/common';
import { Component, inject, NgModule, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastServiceService } from '../services/toast-service.service';
import { SpinnerServicesService } from '../services/spinner-services.service';
import { TranslateModule } from '@ngx-translate/core';
import { HeaderComponent } from "../shared/header/header.component";
import { LanguageService } from '../services/language-service.service';

@Component({
  selector: 'app-create-new-password',
  imports: [FormsModule, CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './create-new-password.component.html',
  styleUrl: './create-new-password.component.scss'
})
export class CreateNewPasswordComponent implements OnInit {

  private toastService = inject(ToastServiceService);
  private spinnerService = inject(SpinnerServicesService);

  passwordForm!: FormGroup;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  token: string = "";
  currentLanguage: string = 'en-US';

  newPassword: any = {
    "Token": "",
    "NewPassword": ""
  }

  private fb = inject(FormBuilder);
  private activatedRoute = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private router = inject(Router);
  private languageService = inject(LanguageService);


  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(params => {
      this.token = params['token'] || '';
    });

    this.passwordForm = this.fb.group(
      {
        password: [
          '',
          [Validators.required, Validators.minLength(10)]
        ],
        confirmPassword: [
          '',
          [Validators.required]
        ]
      },
      { validator: this.passwordMatchValidator }
    );
    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }

  passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    return password && confirmPassword && password === confirmPassword
      ? null
      : { 'mismatch': true };
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit(): void {
    if (this.passwordForm.valid) {
      this.spinnerService.showLoading();

      const { password } = this.passwordForm.value;

      this.newPassword = {
        Token: this.token,
        NewPassword: password,
      };

      this.authService.createNewPassword(this.newPassword).subscribe({
        next: (response) => {
          if (response?.success) {
            this.toastService.showToast("toastMessages.createNewPassword.success", "success");
            this.router.navigate([`/${this.currentLanguage}/home`]);
          } else {
            const errorMessage = response?.message || "toastMessages.createNewPassword.error";
            this.toastService.showToast(errorMessage, "error");
          }
          this.spinnerService.hideLoading();
        },
        error: () => {
          this.toastService.showToast("toastMessages.createNewPassword.error", "error");
          this.spinnerService.hideLoading();
        },
      });
    } else {
      this.toastService.showToast("toastMessages.createNewPassword.invalid", "error");
    }
  }

}
