import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SharedServicesService } from '../../services/shared-services.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

  ngOnInit() {
    this.getUserProfile();
  }

  private authService = inject(AuthService);
  private sharedServices = inject(SharedServicesService);
  private router = inject(Router);

  @Input() isVisible: boolean = true;

  isSignInRoute(): boolean {
    return this.router.url === '/sign-IN';
  }

  scrollTo(id: string) {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  dropdownOpen = false;

  user: any = {
    id: 0,
    username: "",
    email: "",
    name: "",
    contentTypeAlias: ""
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  logout(): void {
    this.authService.logout();
  }

  isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  getUserProfile() {
    this.sharedServices.userProfile$.subscribe((profile: any) => {
      this.user = profile || '';
    });
  }
}

