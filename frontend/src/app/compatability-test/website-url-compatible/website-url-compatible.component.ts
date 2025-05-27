import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from "../../shared/header/header.component";
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';
import { FormsModule } from '@angular/forms';

// Interface for the country
interface Country {
  code: string;
  name: string;
}

@Component({
  selector: 'app-website-url-compatible',
  imports: [CommonModule, HeaderComponent, TranslateModule, FormsModule],
  standalone: true,
  templateUrl: './website-url-compatible.component.html',
  styleUrls: ['./website-url-compatible.component.scss']
})
export class WebsiteURLCompatibleComponent implements OnInit {

  private router = inject(Router);
  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);

  currentLanguage = localStorage.getItem('language') || 'en-US';
  selectedCountry: Country = { code: 'de', name: 'Germany' };
  dropdownOpen: boolean = false;
  inputUrl: string = "";

  // List of countries
  countries: Country[] = [
    { code: 'us', name: 'United States' },
    { code: 'de', name: 'Germany' },
    { code: 'ge', name: 'United Kingdom' },
  ];

  ngOnInit(): void {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });
  }

  // Toggle dropdown visibility on click
  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  // Handle country selection
  selectCountry(country: Country): void {
    this.selectedCountry = country;
    this.dropdownOpen = false; // Close dropdown after selection
  }

  navigateToGenerateReport() {
    this.router.navigate([`/${this.currentLanguage}/compatibilitytest/websiteURLreport`], { queryParams: { url: this.inputUrl } })

  }
}
