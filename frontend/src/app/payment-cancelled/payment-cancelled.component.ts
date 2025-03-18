import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-payment-cancelled',
  imports: [TranslateModule],
  templateUrl: './payment-cancelled.component.html',
  styleUrl: './payment-cancelled.component.scss'
})
export class PaymentCancelledComponent implements OnInit {
  currentLanguage: string = localStorage.getItem('language') || 'en-US';

  constructor(
    private _router: Router,
  ) { }

  ngOnInit(): void {
    setTimeout(() => {
      this._router.navigate([`/${this.currentLanguage}/home`])
    }, 3000)

  }

  redirectPage():void {
    this._router.navigate([`/${this.currentLanguage}/home`])
  }
}