import { Component, inject, OnInit } from '@angular/core';
import { CompliantCheckCardComponent } from "../compliant-check-card/compliant-check-card.component";
import { ProgressBarComponent } from "../charts/progress-bar/progress-bar.component";
import { PieChartComponent } from "../charts/pie-chart/pie-chart.component";
import { CompliantTabComponent } from "../compliant-tab/compliant-tab.component";
import { HeaderComponent } from "../../shared/header/header.component";
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';
import { CompatibilityService } from '../compatibility.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SharedServicesService } from '../../services/shared-services.service';
import { ToastServiceService } from '../../services/toast-service.service';

interface FullDomainScanResponse {
  success: boolean;
  message: string;
  url: string;
}

@Component({
  selector: 'app-website-url-report',
  imports: [CompliantCheckCardComponent, ProgressBarComponent, PieChartComponent, CompliantTabComponent, HeaderComponent, TranslateModule],
  templateUrl: './website-url-report.component.html',
  styleUrl: './website-url-report.component.scss'
})
export class WebsiteURLReportComponent implements OnInit {

  issueList = [
    { label: 'compatibility_test.website_url_report.issueList.critical_issues', value: 0, totalFailedElement: 0, iconClass: 'fa-solid fa-circle-info', usedFor: "Critical Issues" },
    { label: 'compatibility_test.website_url_report.issueList.serious_issues', value: 0, totalFailedElement: 0, iconClass: 'fa-solid fa-check', usedFor: "Serious Issues" },
    { label: 'compatibility_test.website_url_report.issueList.moderate_issues', value: 0, totalFailedElement: 0, iconClass: 'fa-solid fa-circle-exclamation', usedFor: "Moderate Issues" },
    { label: 'compatibility_test.website_url_report.issueList.minor_issues', value: 0, totalFailedElement: 0, iconClass: 'fa-regular fa-flag', usedFor: "Minor Issues" }
  ];
  websiteURL = "";
  queryUrl: string = '';
  complaintChecker: { header: string, isCompliant: boolean } = {
    header: "",
    isCompliant: false
  }

  currentLanguage = localStorage.getItem('language') || 'en-US';

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);
  private compatibilityService = inject(CompatibilityService);
  private activatedRoute = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private router = inject(Router);
  private sharedService = inject(SharedServicesService);
  private toastService = inject(ToastServiceService);

  ngOnInit(): void {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });
    // Get data from shared API
    this.activatedRoute.queryParams.subscribe(params => {
      this.queryUrl = params['url'] || ''
      this.compatibilityService.fetchData(this.queryUrl);
      setTimeout(() => {
        this.compatibilityService.fetchAISuggestions(this.queryUrl);
      }, 5000); 
    })

    // Get data on Parent
    this.compatibilityService.data$.subscribe(data => {
      if (data) {
        if (data.success) {
          this.websiteURL = data.url;
          const complianceStatus = data['Compliance Status'];

          this.complaintChecker.header = complianceStatus;
          this.complaintChecker.isCompliant = complianceStatus !== "Not Compliant";

          const issueCounts: Record<string, number> = {
            "Critical Issues": data.issues['Critical Issues'].length,
            "Serious Issues": data.issues['Serious Issues'].length,
            "Moderate Issues": data.issues['Moderate Issues'].length,
            "Minor Issues": data.issues['Minor Issues'].length
          };

          const totalIssues = Object.values(issueCounts).reduce((sum, count) => sum + count, 0);

          this.issueList.forEach(issue => {
            const count = issueCounts[issue.usedFor] ?? 0;
            issue.value = this.calculatePercentage(count, totalIssues);
            issue.totalFailedElement = count;
          });
        }
        // else{
        //   this.toastService.showToast("")
        // }
      }
    });
  }
  calculatePercentage(partialValue: number, totalValue: number): number {
    if (totalValue === 0) {
      return 0;
    }
    return (partialValue / totalValue) * 100;
  }

  checkUserLogin() {
    if (this.authService.isLoggedIn() && this.getUserRole() === 'endUser') {
      this.scanFullDomain();

    } else {
      this.sharedService.redirectFlag = true;
      this.sharedService.previousUrl = this.router.url;
      this.router.navigate([`/${this.currentLanguage}/sign-IN`]);

    }
  }

  getUserRole() {
    const userProfile = localStorage.getItem('userProfile');
    if (userProfile) {
      return JSON.parse(userProfile).contentTypeAlias;
    }
  }

  getUserProfile() {
    const userProfile = localStorage.getItem('userProfile');
    if (userProfile) {
      const parsedProfile = JSON.parse(userProfile);
      return parsedProfile.email;
    }
  }

  getSearchPath(): string {
    return this.activatedRoute.snapshot.queryParams['url'] || '';
  }

  scanFullDomain() {
    this.compatibilityService.fullDomainScan(this.getSearchPath(), this.getUserProfile()).subscribe({
      next: (response: FullDomainScanResponse) => {
        if (response.success) {
          this.toastService.showToast(response.message, "success");
        } else {
          this.toastService.showToast(response.message, "error");
        }
      },
      error: (err) => {
        this.toastService.showToast("Something went wrong, please try again", "error");
      }
    });
  }
}
