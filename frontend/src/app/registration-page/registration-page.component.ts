import { Component, inject } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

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
  private router = inject(Router)

  newUserRegistration() {
    if (this.user.Email === '' || this.user.Password === '' || this.user.Name === '') {
      this.errorMessage = "Registration failed! Please complete all the required fields.";
      return
    }

    if (this.user.Password.length < 10) {
      this.errorMessage = "Registration failed! Password must be at least 10 characters long.";
      return
    }

    this.authService.registerNewUser(this.user).subscribe({
      next: (response) => {
        alert('Registration successful!');
      this.router.navigateByUrl('/')
      },
      error: (error) => {
        console.error('There was an error during the registration process', error);
        alert('Registration failed. Please try again.');
      }
    });
  }
}
