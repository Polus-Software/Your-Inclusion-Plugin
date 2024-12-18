import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";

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

  private router = inject(Router)

  websiteURL: string = "";
  error: boolean = false;

  navigateToConfigration() {
    if (this.websiteURL.trim()) {
      this.router.navigate(['/configuration-ui'])
    } else {
      this.error = true;
    }
  }
}
