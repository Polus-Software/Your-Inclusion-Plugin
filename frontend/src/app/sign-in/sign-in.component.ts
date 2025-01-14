import { AfterViewInit, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { GoogleAuthService } from '../services/google-auth.service';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SharedServicesService } from '../services/shared-services.service';
import { SpinnerServicesService } from '../services/spinner-services.service';

@Component({
  selector: 'app-sign-in',
  imports: [RouterLink, HeaderComponent, FormsModule, CommonModule],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss'
})
export class SignINComponent implements AfterViewInit {
  isSectionVisible = false;
  email: string = '';
  password: string = '';
  errorMessage: string = '';

  private googleAuthService = inject(GoogleAuthService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private sharedServices = inject(SharedServicesService);
  private spinnerServices = inject(SpinnerServicesService);

  ngAfterViewInit() {
    this.googleAuthService.initGoogleButton('google-signin-button')
      .catch(error => console.error('Google script failed to load:', error));
  }

  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = "Signin Failed! Please enter username and password.";
      return;
    }
    const credentials = { email: this.email, password: this.password };
    this.spinnerServices.showLoading();
    this.authService.signIn(credentials).subscribe({
      next: (response) => {
        const token = response.token;
        this.authService.saveToken(token);
        this.getuserProfile();
        this.spinnerServices.hideLoading();
        this.router.navigate(['/my-orders']);
      },
      error: (error) => {
        this.errorMessage = "Signin Failed! Incorrect username or password.";
        this.spinnerServices.hideLoading();
      },
    });
  }

  getuserProfile() {
    this.authService.getUserProfile().subscribe((response) => {
      this.sharedServices.setUserProfile(response);
    }, (error) => {
      console.log("Error in getting user profile", error);

    });
  }
}
