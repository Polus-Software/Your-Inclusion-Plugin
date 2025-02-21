import { Component, inject, Input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';
import { CommonModule } from '@angular/common';
import { CompatabilityService } from '../compatability.service';
import { CompatabilityReport } from '../Compatability.model';

@Component({
  selector: 'app-compliant-check-card',
  imports: [TranslateModule, CommonModule],
  templateUrl: './compliant-check-card.component.html',
  styleUrl: './compliant-check-card.component.scss'
})
export class CompliantCheckCardComponent {
  currentLanguage = localStorage.getItem('language') || 'en-US';
  data: CompatabilityReport | null = null;

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);
  private compatabilityService = inject(CompatabilityService);


  @Input() compliantChecker!: { header: string; isCompliant: boolean; };

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

    this.compatabilityService.data$.subscribe(Response => {
      this.data = Response;
      console.log(this.data);
      
    })

  }
}