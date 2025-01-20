import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private languageSubject = new BehaviorSubject<string>('en-US');
  currentLanguage$ = this.languageSubject.asObservable();

  constructor(
    private router: Router,
    private translate: TranslateService
  ) {
    const storedLang = localStorage.getItem('language') || 'en-US';
    console.log(storedLang);
    
    this.setLanguage(storedLang);
  }

  setLanguage(lang: string) {
    localStorage.setItem('language', lang);
    this.languageSubject.next(lang);
    this.translate.use(lang);
    const currentUrl = this.router.url;
    const newUrl = currentUrl.replace(/^\/[a-zA-Z]{2}/, `/${lang}`); 
    this.router.navigateByUrl(newUrl);
  }

  getLanguage(): string {
    return localStorage.getItem('language') || 'en-US';
  }
}
