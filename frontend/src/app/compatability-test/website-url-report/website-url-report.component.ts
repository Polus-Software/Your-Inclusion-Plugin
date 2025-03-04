import { Component, inject, OnInit } from '@angular/core';
import { CompliantCheckCardComponent } from "../compliant-check-card/compliant-check-card.component";
import { ProgressBarComponent } from "../charts/progress-bar/progress-bar.component";
import { PieChartComponent } from "../charts/pie-chart/pie-chart.component";
import { CompliantTabComponent } from "../compliant-tab/compliant-tab.component";
import { HeaderComponent } from "../../shared/header/header.component";
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';

@Component({
  selector: 'app-website-url-report',
  imports: [CompliantCheckCardComponent, ProgressBarComponent, PieChartComponent, CompliantTabComponent, HeaderComponent, TranslateModule],
  templateUrl: './website-url-report.component.html',
  styleUrl: './website-url-report.component.scss'
})
export class WebsiteURLReportComponent implements OnInit {

  issueList = [
    { label: 'compatibility_test.website_url_report.issueList.issues_tab', value: 10, iconClass: 'fa-solid fa-circle-info' },
    { label: 'compatibility_test.website_url_report.issueList.audits_tab', value: 26, iconClass: 'fa-solid fa-check' },
    { label: 'compatibility_test.website_url_report.issueList.manual_audits_tab', value: 16, iconClass: 'fa-solid fa-circle-exclamation' },
    { label: 'compatibility_test.website_url_report.issueList.not_applicable', value: 80, iconClass: 'fa-regular fa-flag' }
  ]
  currentLanguage = localStorage.getItem('language') || 'en-US';

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);


  ngOnInit(): void {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }
}
