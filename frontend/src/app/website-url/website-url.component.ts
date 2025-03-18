import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { SharedServicesService } from '../services/shared-services.service';
import { LanguageService } from '../services/language-service.service';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-website-url',
  imports: [FormsModule, CommonModule, HeaderComponent, BreadcrumbComponent, TranslateModule],
  templateUrl: './website-url.component.html',
  styleUrl: './website-url.component.scss'
})
export class WebsiteUrlComponent implements OnInit, OnDestroy {

  isSectionVisible = false;

  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '2';
  buy = "3"
  isHtmlContent = true;
  websiteURLInput: string = "";
  error: boolean = false;
  currentLanguage: string = 'en-US';

  $languageSubscription: Subscription = new Subscription();

  constructor(private _router: Router, private _sharedServicesService: SharedServicesService, private _languageService: LanguageService) { }

  ngOnInit() {
    this.selectComponentLanguage();
  }

  ngOnDestroy() {
    this.$languageSubscription.unsubscribe();
  }

  selectComponentLanguage() {
    this.$languageSubscription.add(this._languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    }));
  }

  navigateToConfigration():void {
    if (this.validateUrl(this.websiteURLInput.trim())) {
      this.setDataToSharedService();
      this._router.navigate([`/${this.currentLanguage}/configuration-ui`]);
    } else {
      this.error = true;
    }
  }

  setDataToSharedService():void {
    this._sharedServicesService.setValue('WebsiteUrl', this.websiteURLInput);
  }

  validateUrl(url: string): boolean {
    const urlPattern = /^(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/;
    return urlPattern.test(url);
  }
}