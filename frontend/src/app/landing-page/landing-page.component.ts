import { Component, inject, OnInit } from '@angular/core';
import { InfoCardComponent } from "../common/info-card/info-card.component";
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-landing-page',
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule,
  ],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);
  private authServices = inject(AuthService)

  currentLanguage: string = 'en-US';


  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }
  
  navigateToWebsiteUrl() {
    const isLoggedIn = this.authServices.isLoggedIn();
    if (isLoggedIn) {
      this.router.navigate([`/${this.currentLanguage}/website-url`]);
    }else{
      this.router.navigate([`/${this.currentLanguage}/sign-IN`]);

    }
  }

  navigateToCompatabilityTest(){
    this.router.navigate([`/${this.currentLanguage}/compatabilitytest/websiteURLcompatible`])
  }
}
