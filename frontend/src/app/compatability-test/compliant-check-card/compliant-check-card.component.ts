import { Component, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';

@Component({
  selector: 'app-compliant-check-card',
  imports: [TranslateModule],
  templateUrl: './compliant-check-card.component.html',
  styleUrl: './compliant-check-card.component.scss'
})
export class CompliantCheckCardComponent {
  currentLanguage = localStorage.getItem('language') || 'en-US';

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);


  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });


  }
}