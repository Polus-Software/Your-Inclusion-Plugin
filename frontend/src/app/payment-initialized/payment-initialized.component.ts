import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DataService } from '../services/data.service.service';

export interface PaymentDetails {
  PaymentId: string;
  PayerId: string;
  Token: string;
}

@Component({
  selector: 'app-payment-initialized',
  imports: [],
  templateUrl: './payment-initialized.component.html',
  styleUrl: './payment-initialized.component.scss'
})
export class PaymentInitializedComponent implements OnInit, OnDestroy {

  private subscriptions = new Subscription();

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _router: Router,
    private _dataService: DataService
  ) { }

  paymentDetail!: PaymentDetails;
  currentLanguage: string = '';

  ngOnInit(): void {
    this.currentLanguage = localStorage.getItem('language') || 'en-US';
    const queryParams = this._activatedRoute.snapshot.queryParams;
    const paymentId = queryParams['paymentId']  || '';
    const PayerID = queryParams['PayerID']  || '';
    const Token = queryParams['token'] || '';

    this.paymentDetail = {
      PaymentId: paymentId,
      PayerId: PayerID,
      Token: Token
    };
    this.postPaymentDetails(this.paymentDetail);
  }

  postPaymentDetails(payment: PaymentDetails): void {
    this.subscriptions.add(
      this._dataService.postPaymentDetails(payment).subscribe({
        next: (response) => {
          if (response?.success) {
            this._router.navigate([`/${this.currentLanguage}/payment-status`], {
              queryParams: { success: 'true' }
            });
          } else {
            this._router.navigate([`/${this.currentLanguage}/payment-status`], {
              queryParams: { success: 'false' }
            });
          }
        },
        error: () => {
          this._router.navigate([`/${this.currentLanguage}/payment-status`], {
            queryParams: { success: 'false' }
          });
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
