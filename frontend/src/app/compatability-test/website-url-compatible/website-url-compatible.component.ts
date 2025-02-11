import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { HeaderComponent } from "../../shared/header/header.component";

// Interface for the country
interface Country {
  code: string;
  name: string;
}

@Component({
  selector: 'app-website-url-compatible',
  imports: [CommonModule, HeaderComponent],
  standalone: true,
  templateUrl: './website-url-compatible.component.html',
  styleUrls: ['./website-url-compatible.component.scss']
})
export class WebsiteURLCompatibleComponent {
  selectedCountry: Country = { code: 'de', name: 'Germany' }; // Default country
  dropdownOpen: boolean = false; // To control dropdown visibility

  // List of countries
  countries: Country[] = [
    { code: 'us', name: 'United States' },
    { code: 'de', name: 'Germany' },
    { code: 'ge', name: 'United Kingdom' },
  ];

  // Toggle dropdown visibility on click
  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  // Handle country selection
  selectCountry(country: Country): void {
    this.selectedCountry = country;
    this.dropdownOpen = false; // Close dropdown after selection
  }
}
