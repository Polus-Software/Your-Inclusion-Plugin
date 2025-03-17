import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { SpinnerServicesService } from '../../services/spinner-services.service';
import { ToastServiceService } from '../../services/toast-service.service';
import { SharedServicesService } from '../../services/shared-services.service';
import { UserCredentials } from '../admin.interface';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-admin-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss'
})
export class AdminLoginComponent implements OnDestroy {
  $subscription = new Subscription();
  userCredentials: UserCredentials = {
    email: '',
    password: '',
    errorMessage: '',
    isAdmin: true
  };

  constructor(private _authService: AuthService, private _router: Router, private _spinnerService: SpinnerServicesService,
    private _toasterService: ToastServiceService, private _sharedService: SharedServicesService) {

  }

  ngOnDestroy(): void {
    this.$subscription.unsubscribe();
  }

  onLogin() {
    if (!this.userCredentials.email || !this.userCredentials.password) {
      this.userCredentials.errorMessage = "Login Failed! Please enter username and password.";
      return;
    }
    this._spinnerService.showLoading();
    this.$subscription.add(this._authService.signIn(this.userCredentials).subscribe({
      next: (response) => {
        if (response?.success) {
          const TOKEN = response?.data?.token;
          const REFRESH_TOKEN = response?.data?.refreshToken;
          this._authService.saveToken(TOKEN);
          this._authService.saveRefreshToken(REFRESH_TOKEN);
          this.getUserProfile();
          setTimeout(() => {
            this._spinnerService.hideLoading();
            this._router.navigate(["/admin/dashboard"]);
          }, 500);
        } else {
          this._spinnerService.hideLoading();
          this.userCredentials.errorMessage = response?.message || "Signin Failed! Incorrect username or password.";
        }
      },
      error: (error) => {
        this._spinnerService.hideLoading();
        this._toasterService.showToast("Something went wrong, Please try again", "error");
      },
    }));
  }

  private getUserProfile(): void {
    this.$subscription.add(this._authService.getUserProfile().subscribe({
      next: (response) => {
        if (response?.success) {
          this._sharedService.setUserProfile(response?.data);
        } else {
          this._toasterService.showToast(response?.message || "Something went wrong, Please try again", "error");
        }
      },
      error: () => {
        this._toasterService.showToast("Something went wrong, Please try again", "error");
      }
    }));
  }
}
