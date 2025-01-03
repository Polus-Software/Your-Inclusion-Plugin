import { Component, inject } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-registration-page',
  imports: [HeaderComponent, FormsModule],
  templateUrl: './registration-page.component.html',
  styleUrl: './registration-page.component.scss'
})
export class RegistrationPageComponent {
  isSectionVisible = false;

  user = {
    Email: '',
    Password: '',
    Username: '',
    IsAdmin: false
  };

  private authService = inject(AuthService);

  newUserRegistration() {    
    this.authService.registerNewUser(this.user).subscribe({
      next: (response) => {        
        alert('Registration successful!');
      },
      error: (error) => {
        console.error('There was an error during the registration process', error);
        alert('Registration failed. Please try again.');
      }
    });
  }
}
