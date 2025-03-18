import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastServiceService } from '../services/toast-service.service';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

interface NewPassword {
  Token: string;
  NewPassword: string;
}

@Component({
  selector: 'app-create-new-password',
  imports: [FormsModule, CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './create-new-password.component.html',
  styleUrl: './create-new-password.component.scss'
})
export class CreateNewPasswordComponent implements OnInit, OnDestroy {

  passwordForm!: FormGroup;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  token: string = "";
  currentLanguage: string = 'en-US';

  newPassword: NewPassword = {
    Token: "",
    NewPassword: ""
  };

  $subscriptions: Subscription = new Subscription();

  constructor(
    private _fb: FormBuilder,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _router: Router,
    private _languageService: LanguageService,
    private _toastService: ToastServiceService,
  ) { }

  ngOnInit(): void {
    this.initializeQueryParams();
    this.initializeForm();
    this.initializeLanguage();
  }

  ngOnDestroy(): void {
    this.$subscriptions.unsubscribe();
  }

  private initializeQueryParams(): void {
    const querySub = this._activatedRoute.queryParams.subscribe(params => {
      this.token = params['token'] || '';
    });
    this.$subscriptions.add(querySub);
  }

  private initializeForm(): void {
    this.passwordForm = this._fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(10)]],
        confirmPassword: ['', [Validators.required]]
      },
      { validator: this.passwordMatchValidator }
    );
  }

  initializeLanguage(): void {
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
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
      const { password } = this.passwordForm.value;

      this.newPassword = {
        Token: this.token,
        NewPassword: password,
      };

      this.$subscriptions.add(
        this._authService.createNewPassword(this.newPassword).subscribe({
          next: (response) => {
            if (response?.success) {
              this._toastService.showToast("toastMessages.createNewPassword.success", "success");
              this._router.navigate([`/${this.currentLanguage}/home`]);
            } else {
              const errorMessage = response?.message || "toastMessages.createNewPassword.error";
              this._toastService.showToast(errorMessage, "error");
            }
          },
          error: () => {
            this._toastService.showToast("toastMessages.createNewPassword.error", "error");
          },
        })
      );
    } else {
      this._toastService.showToast("toastMessages.createNewPassword.invalid", "error");
    }
  }
}