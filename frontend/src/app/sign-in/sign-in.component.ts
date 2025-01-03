import { AfterViewInit, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { GoogleAuthService } from '../services/google-auth.service';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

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
  Username: string = "binilbpx2";
  MemberTypeAlias: string = "EndUser";
  errorMessage: boolean = false;

  // constructor(private googleAuthService: GoogleAuthService) { }
  private googleAuthService = inject(GoogleAuthService);
  private authService = inject(AuthService);
  private router = inject(Router);

  ngAfterViewInit() {
    this.googleAuthService.initGoogleButton('google-signin-button')
      .catch(error => console.error('Google script failed to load:', error));
  }

  onLogin() {
    const credentials = { email: this.email, password: this.password, Username: this.Username, MemberTypeAlias: this.MemberTypeAlias };

    this.authService.signIn(credentials).subscribe({
      next: (response) => {
        const token = response.token;
        this.authService.saveToken(token);
        this.router.navigate(['/my-orders']);
      },
      error: (error) => {
        this.errorMessage = true;
      },
    });
  }
}
