import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { AuthService } from '../services/auth.service';
import { Subscription } from 'rxjs';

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
export class LandingPageComponent implements OnInit, OnDestroy {

  currentLanguage: string = 'en-US';
  $subscriptions: Subscription = new Subscription();

  constructor(
    private _router: Router,
    private _languageService: LanguageService,
    private _authServices: AuthService
  ) { }

  ngOnInit() {
    this.selectComponentLanguage();
  }

  ngOnDestroy() {
    this.$subscriptions.unsubscribe();
  }

  selectComponentLanguage() {
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  navigateToWebsiteUrl() {
    const isLoggedIn = this._authServices.isLoggedIn();
    if (isLoggedIn) {
      this._router.navigate([`/${this.currentLanguage}/website-url`]);
    } else {
      this._router.navigate([`/${this.currentLanguage}/sign-IN`]);
    }
  }
  navigateToCompatabilityTest(){
    this._router.navigate([`/${this.currentLanguage}/compatibilitytest/websiteURLcompatible`])
  }
}

