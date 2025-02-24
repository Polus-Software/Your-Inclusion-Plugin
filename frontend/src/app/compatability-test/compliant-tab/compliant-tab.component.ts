import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';
import { CompatibilityService } from '../compatibility.service';
import { CompatabilityReport } from '../Compatibility.model';
import { CompliantTabTableComponent } from "../compliant-tab-table/compliant-tab-table.component";

@Component({
  selector: 'app-compliant-tab',
  imports: [CommonModule, TranslateModule, CompliantTabTableComponent],
  templateUrl: './compliant-tab.component.html',
  styleUrl: './compliant-tab.component.scss'
})
export class CompliantTabComponent implements OnInit {
  data: CompatabilityReport | null = null;

  selectedTab = 1;
  currentLanguage = localStorage.getItem('language') || 'en-US';

  tableHeaders = {
    issues: 'compatibility_test.complaint_tab.table_header_issues',
    failingElements: 'compatibility_test.complaint_tab.table_header_failing_elements',
    disabilities: 'compatibility_test.complaint_tab.table_header_disabilities',
    criteria: 'compatibility_test.complaint_tab.table_header_criteria',
    level: 'compatibility_test.complaint_tab.table_header_level'
  };

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);
  private CompatibilityService = inject(CompatibilityService);

  ngOnInit(): void {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

    this.CompatibilityService.data$.subscribe(Response => {
      this.data = Response;
    })

  }

  selectTab(tabNumber: number) {
    this.selectedTab = tabNumber;
  }
}
