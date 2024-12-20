import { AfterViewInit, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { GoogleAuthService } from '../services/google-auth.service';

@Component({
  selector: 'app-sign-in',
  imports: [RouterLink, HeaderComponent],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss'
})
export class SignINComponent implements AfterViewInit {
  isSectionVisible = false;

  constructor(private googleAuthService: GoogleAuthService) { }

  ngAfterViewInit() {
    this.googleAuthService.initGoogleButton('google-signin-button')
      .catch(error => console.error('Google script failed to load:', error));
  }
}
