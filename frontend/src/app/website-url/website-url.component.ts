import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { SharedServicesService } from '../services/shared-services.service';

@Component({
  selector: 'app-website-url',
  imports: [FormsModule, CommonModule, HeaderComponent, BreadcrumbComponent],
  templateUrl: './website-url.component.html',
  styleUrl: './website-url.component.scss'
})
export class WebsiteUrlComponent {

  isSectionVisible = false;

  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '2';
  buy = "3"
  isHtmlContent = true;

  private router = inject(Router);
  private sharedServicesService = inject(SharedServicesService);

  websiteURL: string = "";
  error: boolean = false;

  navigateToConfigration() {
    if (this.validateUrl(this.websiteURL.trim())) {
      this.setDataToSharedService();
      this.router.navigate(['/configuration-ui'])
    } else {
      this.error = true;
    }
  }

  setDataToSharedService() {
    this.sharedServicesService.setValue('WebsiteUrl', this.websiteURL)
  }

  validateUrl(url: string): boolean {
    const urlPattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
    return urlPattern.test(url);
  }
}
