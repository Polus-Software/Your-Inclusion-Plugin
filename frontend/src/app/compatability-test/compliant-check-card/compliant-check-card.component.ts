import { Component, inject, Input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';
import { CommonModule } from '@angular/common';
import { CompatibilityService } from '../compatibility.service';
import { AISuggestions } from '../Compatibility.model';

@Component({
  selector: 'app-compliant-check-card',
  imports: [TranslateModule, CommonModule],
  templateUrl: './compliant-check-card.component.html',
  styleUrl: './compliant-check-card.component.scss'
})
export class CompliantCheckCardComponent {
  loading = true;
  currentLanguage = localStorage.getItem('language') || 'en-US';
  data: AISuggestions | null = null;

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);
  private CompatibilityService = inject(CompatibilityService);


  @Input() compliantChecker!: { header: string; isCompliant: boolean; };

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

    this.CompatibilityService.aiData$.subscribe(Response => {
      if (Response !== null) {
        this.data = Response;
        console.log(this.data);
        this.loading = false;
      }
    })

  }
}