import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { SharedServicesService } from '../services/shared-services.service';
import { LanguageService } from '../services/language-service.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-website-url',
  imports: [FormsModule, CommonModule, HeaderComponent, BreadcrumbComponent, TranslateModule],
  templateUrl: './website-url.component.html',
  styleUrl: './website-url.component.scss'
})
export class WebsiteUrlComponent implements OnInit {

  isSectionVisible = false;

  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '2';
  buy = "3"
  isHtmlContent = true;

  private router = inject(Router);
  private sharedServicesService = inject(SharedServicesService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);


  websiteURL: string = "";
  error: boolean = false;
  currentLanguage: string = 'en-US';

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }

  navigateToConfigration() {
    if (this.validateUrl(this.websiteURL.trim())) {
      this.setDataToSharedService();
      this.router.navigate([`/${this.currentLanguage}/configuration-ui`])
    } else {
      this.error = true;
    }
  }

  setDataToSharedService() {
    this.sharedServicesService.setValue('WebsiteUrl', this.websiteURL)
  }

  validateUrl(url: string): boolean {
    const urlPattern = /^(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/;
    return urlPattern.test(url);
  }
}
