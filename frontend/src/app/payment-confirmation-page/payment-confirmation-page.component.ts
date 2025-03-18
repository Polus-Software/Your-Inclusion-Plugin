import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-payment-confirmation-page',
  imports: [CommonModule, TranslateModule],
  templateUrl: './payment-confirmation-page.component.html',
  styleUrls: ['./payment-confirmation-page.component.scss']
})
export class PaymentConfirmationPageComponent implements OnInit, OnDestroy {

  countdown: number = 3;
  timerId: any;
  isSuccess: boolean = true;
  currentLanguage: string = 'en-US';

  private subscriptions: Subscription = new Subscription();

  constructor(
    private _router: Router,
    private _location: Location,
    private _route: ActivatedRoute,
    private _languageService: LanguageService,
  ) { }

  ngOnInit(): void {
    this.selectComponentLanguage();
    this.handleQueryParams();
    this.startCountdownTimer();
  }

  selectComponentLanguage(): void {
    this.subscriptions.add(
      this._languageService.currentLanguage$.subscribe(lang => {
        this.currentLanguage = lang;
      })
    );
  }

  handleQueryParams(): void {
    this.subscriptions.add(
      this._route.queryParams.subscribe(params => {
        const successParam = params['success'];
        if (successParam === 'true' || successParam === 'false') {
          this.isSuccess = successParam === 'true';
        } else {
          this._router.navigate([`/${this.currentLanguage}/home`]);
        }
      })
    );
  }

  startCountdownTimer(): void {
    this.timerId = setInterval(() => {
      this.countdown--;

      if (this.countdown <= 0) {
        clearInterval(this.timerId);
        if (this.isSuccess) {
          this._router.navigate([`/${this.currentLanguage}/generate-script`], { replaceUrl: true })
            .then(() => this._location.replaceState(`/${this.currentLanguage}/generate-script`));
        } else {
          this._router.navigate([`/${this.currentLanguage}/purchase-plan`], { replaceUrl: true })
            .then(() => this._location.replaceState(`/${this.currentLanguage}/purchase-plan`));
        }
      }
    }, 1000);
  }

  redirectURL(): void {
    this._location.replaceState(`/${this.currentLanguage}/generate-script`);
  }

  ngOnDestroy(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
    }
    this.subscriptions.unsubscribe();
  }
}
