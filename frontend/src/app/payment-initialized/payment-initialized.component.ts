import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

interface PaymentDetails {
  PaymentId: string;
  PayerId: string;
}

@Component({
  selector: 'app-payment-initialized',
  imports: [],
  templateUrl: './payment-initialized.component.html',
  styleUrls: ['./payment-initialized.component.scss']
})
export class PaymentInitializedComponent implements OnInit {

  private activatedRoute = inject(ActivatedRoute);
  private authServices = inject(AuthService);
  private router = inject(Router);

  paymentDetail!: PaymentDetails;

  currentLanguage: any

  ngOnInit(): void {
    this.currentLanguage = localStorage.getItem('language') || 'en-US'
    const queryParams = this.activatedRoute.snapshot.queryParams;
    const paymentId = queryParams['paymentId'];
    const token = queryParams['token'];
    const PayerID = queryParams['PayerID'];

    this.paymentDetail = {
      PaymentId: paymentId,
      PayerId: PayerID
    };
    this.postPaymentDetails(this.paymentDetail);
  }

  postPaymentDetails(payment: any): void {
    this.authServices.postPaymentDetails(payment).subscribe({
      next: (response) => {
        if (response?.success) {
          this.router.navigate([`/${this.currentLanguage}/payment-status`], {
            queryParams: { success: 'true' },
          });
        } else {
          this.router.navigate([`/${this.currentLanguage}/payment-status`], {
            queryParams: { success: 'false' },
          });
        }
      },
      error: (error) => {
        this.router.navigate([`/${this.currentLanguage}/payment-status`], {
          queryParams: { success: 'false' },
        });
      }
    })
  }
}
