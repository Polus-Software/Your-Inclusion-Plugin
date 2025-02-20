import { Component, inject, Input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-compliant-check-card',
  imports: [TranslateModule, CommonModule],
  templateUrl: './compliant-check-card.component.html',
  styleUrl: './compliant-check-card.component.scss'
})
export class CompliantCheckCardComponent {
  currentLanguage = localStorage.getItem('language') || 'en-US';

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);

  @Input() compliantChecker!: { header: string; isCompliant: boolean; };

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }
}