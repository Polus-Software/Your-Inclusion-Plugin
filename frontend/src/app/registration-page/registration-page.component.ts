import { Component, inject } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ToastServiceService } from '../services/toast-service.service';
import { GoogleAuthService } from '../services/google-auth.service';
import { SharedServicesService } from '../services/shared-services.service';
import { SpinnerServicesService } from '../services/spinner-services.service';

@Component({
  selector: 'app-registration-page',
  imports: [HeaderComponent, FormsModule, CommonModule],
  templateUrl: './registration-page.component.html',
  styleUrl: './registration-page.component.scss'
})
export class RegistrationPageComponent {
  isSectionVisible = false;
  errorMessage: string = '';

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


  ngAfterViewInit() {
    this.googleAuthService.initGoogleButton('google-signin-button')
      .catch(error => console.error('Google script failed to load:', error));
  }


  newUserRegistration() {
    if (this.user.Email === '' || this.user.Password === '' || this.user.Name === '') {
      this.errorMessage = "Registration failed! Please complete all the required fields.";
      return
    }

    if (this.user.Password.length < 10) {
      this.errorMessage = "Registration failed! Password must be at least 10 characters long.";
      return
    }
    this.spinnerServices.showLoading();
    this.authService.registerNewUser(this.user).subscribe({
      next: (response) => {
        this.spinnerServices.hideLoading();
        this.toastService.showToast('User Registration Successful! Please Login', 'success');
        this.router.navigateByUrl('/');
      },
      error: (error) => {
        this.spinnerServices.hideLoading();
        this.toastService.showToast('There was an error during the registration process', 'error');
      }
    });
  }

  
}
