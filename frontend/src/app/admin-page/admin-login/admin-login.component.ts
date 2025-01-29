import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { SpinnerServicesService } from '../../services/spinner-services.service';
import { ToastServiceService } from '../../services/toast-service.service';
import { SharedServicesService } from '../../services/shared-services.service';

@Component({
  selector: 'app-admin-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss'
})
export class AdminLoginComponent {
  errorMessage: string = "";
  email: string = '';
  password: string = '';

  private authService = inject(AuthService);
  private router = inject(Router);
  private spinnerServices = inject(SpinnerServicesService);
  private toast = inject(ToastServiceService);
  private sharedServices = inject(SharedServicesService);



  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = "Signin Failed! Please enter username and password.";
      return;
    }

    const credentials = { email: this.email, password: this.password, isAdmin: true };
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
            this.router.navigate(["/admin/dashboard"]);
          }, 500);
        } else {
          this.spinnerServices.hideLoading();
          this.errorMessage = response?.message || "Signin Failed! Incorrect username or password.";
        }
      },
      error: (error) => {
        this.spinnerServices.hideLoading();
        this.toast.showToast("Something went wrong, Please try again", "error");
      },
    });
  }

  getUserProfile() {
    this.authService.getUserProfile().subscribe({
      next: (response) => {
        if (response?.success) {
          this.sharedServices.setUserProfile(response.data);
        } else {
          this.toast.showToast(response?.message || "Something went wrong, Please try again", "error");
        }
      },
      error: () => {
        this.toast.showToast("Something went wrong, Please try again", "error");
      }
    });
  }

}
