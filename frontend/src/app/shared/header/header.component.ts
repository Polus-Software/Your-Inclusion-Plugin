import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SharedServicesService } from '../../services/shared-services.service';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { LanguageService } from '../../services/language-service.service';

@Component({
  selector: 'app-header',
  imports: [CommonModule, TranslateModule, FormsModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  @Input() isVisible: boolean = true;

  currentLanguage: string = 'en-US';
  availableLanguages = [
    { code: 'en-US', name: 'English' },
    { code: 'de-DE', name: 'German' },
  ];

  dropdownOpen = false;
  sidebarOpen = false;  // Track the navbar state

  user: any = {
    id: 0,
    username: "",
    email: "",
    name: "",
    contentTypeAlias: ""
  };

  private authService = inject(AuthService);
  private sharedServices = inject(SharedServicesService);
  private router = inject(Router);
  private languageService = inject(LanguageService);

  ngOnInit() {
    this.getUserProfile();
    const savedLanguage = localStorage.getItem('language');
    this.currentLanguage = savedLanguage ? savedLanguage : 'en-US';

    const urlSegments = this.router.url.split('/');
    if (urlSegments.length > 1 && /^[a-zA-Z-]+$/.test(urlSegments[1])) {
      urlSegments[1] = savedLanguage || 'en-US';
    } else {
      urlSegments.splice(1, 0, savedLanguage || 'en-US');
    }

    const newUrl = urlSegments.join('/');
    this.router.navigateByUrl(newUrl);
  }

  // Toggle the sidebar (for the mobile view)
  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen; // Toggle the state
  }

  isSignInRoute(): boolean {
    return this.router.url === `/${this.currentLanguage}/sign-IN`;
  }

  scrollTo(id: string) {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  changeLanguage(event: Event) {
    const selectedLanguage = (event.target as HTMLSelectElement).value;
    this.languageService.setLanguage(selectedLanguage);
    this.currentLanguage = selectedLanguage;
    const urlSegments = this.router.url.split('/');
    if (urlSegments.length > 1 && /^[a-zA-Z-]+$/.test(urlSegments[1])) {
      urlSegments[1] = this.currentLanguage;
    } else {
      urlSegments.splice(1, 0, this.currentLanguage);
    }

    document.documentElement.lang = this.currentLanguage;
    
    const newUrl = urlSegments.join('/');
    this.router.navigateByUrl(newUrl);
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

  gotohome() {
    if (this.router.url === `/${this.currentLanguage}/home`) {
      this.scrollTo("home");
    }
    this.router.navigate([`/${this.currentLanguage}/home`]);
  }

  gotoOrders() {
    this.router.navigate([`/${this.currentLanguage}/my-orders`]);
  }

  gotoProfile() {
    this.router.navigate([`/${this.currentLanguage}/user-profile`]);
  }

  gotologin() {
    this.router.navigate([`/${this.currentLanguage}/sign-IN`]);
  }

  navigateToWebsiteUrl() {
    const isLoggedIn = this.authService.isLoggedIn();
    if (isLoggedIn) {
      this.router.navigate([`/${this.currentLanguage}/website-url`]);
    } else {
      this.router.navigate([`/${this.currentLanguage}/sign-IN`]);
    }
  }
  gotoScanHistory() {
    this.router.navigate([`/${this.currentLanguage}/scan-history`]);
  }
}
