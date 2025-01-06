import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { AuthService } from '../services/auth.service';
import { SharedServicesService } from '../services/shared-services.service';

@Component({
  selector: 'app-configuration-ui',
  imports: [CommonModule, FormsModule, RouterLink, HeaderComponent, BreadcrumbComponent],
  templateUrl: './configuration-ui.component.html',
  styleUrl: './configuration-ui.component.scss'
})
export class ConfigurationUIComponent {

  languages: { iSoCode: any; cultureName: string }[] = [];
  selectedLanguageId: any;

  private authService = inject(AuthService);
  private sharedServicesService = inject(SharedServicesService);

  ngOnInit(): void {
    this.getlanguage();
  }

  isSectionVisible = false;

  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '2';
  buy = "3"
  isHtmlContent = true;

  colorDisplay: string = "#393636";
  colorCode: string = "#393636";

  selectedOption: string = 'default';
  isCustomFieldDisabled: boolean = true;

  onChange() {
    if (this.selectedOption === 'default') {
      this.colorDisplay = '#393636';
      this.colorCode = '#393636';
    }
    this.isCustomFieldDisabled = this.selectedOption !== 'custom';
  }
  openColorPicker(): void {
    document.getElementById('color-input')?.click();
  }

  openColorPickerFromHex(): void {
    document.getElementById('color-input')?.click();
  }

  updateColor(event: Event): void {
    const selectedColor = (event.target as HTMLInputElement).value;
    this.colorDisplay = selectedColor;
    this.colorCode = selectedColor;
  }
  getlanguage() {
    this.authService.getuserLanguage().subscribe((data: any) => {
      this.languages = data;
      if (this.languages.length > 0) {
        this.selectedLanguageId = this.languages[0].iSoCode;
      }
    });
  }
setDataToSharedService() {
    this.sharedServicesService.setValue('LanguageIsoCode', this.languages.find((lang) => lang.iSoCode === this.selectedLanguageId)?.iSoCode);
    this.sharedServicesService.setValue('ColorCode', this.colorCode);
}
}
