import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SharedServicesService } from '../../services/shared-services.service';
import * as bootstrap from 'bootstrap';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule, TranslateModule, FormsModule, TranslateModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {

  currentLanguage: string = 'en';
  availableLanguages = [
    { code: 'en', name: 'English' },
    { code: 'de', name: 'German' },
  ];
  ngOnInit() {
    this.getUserProfile();
    const savedLanguage = localStorage.getItem('language');
    this.currentLanguage = savedLanguage ? savedLanguage : 'en';
  }

  private authService = inject(AuthService);
  private sharedServices = inject(SharedServicesService);
  private router = inject(Router);
  private translate = inject(TranslateService);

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

  changeLanguage(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const selectedLanguage = selectElement.value;

    // Set the language in the translate service
    this.translate.use(selectedLanguage);

    // Store the selected language in localStorage to persist on reload
    localStorage.setItem('language', selectedLanguage);
    this.currentLanguage = selectedLanguage;

    // Get the current URL and update the language
    const currentUrl = this.router.url; // Get the full current URL
    const newUrl = currentUrl.replace(/^\/[a-zA-Z]{2}/, `/${selectedLanguage}`); // Replace current language with selected language

    // Navigate to the new URL with the updated language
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
}

