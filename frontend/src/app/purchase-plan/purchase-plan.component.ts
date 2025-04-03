import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { HeaderComponent } from "../shared/header/header.component";
import { PurchasePlanCardComponent } from "../common/purchase-plan-card/purchase-plan-card.component";
import { SharedServicesService } from '../services/shared-services.service';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { ToastServiceService } from '../services/toast-service.service';
import { Subscription } from 'rxjs';
import { DataService } from '../services/data.service.service';
import { PaymentPeriodDetails } from '../admin-page/admin.interface';
import { FormsModule } from '@angular/forms';

interface PaymentPeriod {
  id: number;
  name: string;
  validityInDays: number;
  amount: number;
  period: PaymentPeriod
}

@Component({
  selector: 'app-purchase-plan',
  imports: [BreadcrumbComponent, HeaderComponent, PurchasePlanCardComponent, CommonModule, TranslateModule, FormsModule],
  templateUrl: './purchase-plan.component.html',
  styleUrls: ['./purchase-plan.component.scss']
})
export class PurchasePlanComponent implements OnInit, OnDestroy {
  isSectionVisible = false;
  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  buy = "3";
  isHtmlContent = true;
  selectedPlanId: number = 0;
  isPlanSelected = false;
  currentLanguage: string = 'en-US';
  paymentPeriod: PaymentPeriodDetails[] = [];
  couponCode: string = '';
  couponError: string = '';
  couponSuccess: string = '';

  $subscriptions = new Subscription();

  constructor(
    private _sharedServicesService: SharedServicesService,
    private _router: Router,
    private _languageService: LanguageService,
    private _toast: ToastServiceService,
    private _dataService: DataService
  ) { }

  ngOnInit(): void {
    this.getPaymentPeriod();

    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  ngOnDestroy(): void {
    this.$subscriptions.unsubscribe();
  }

  getPaymentPeriod(): void {
    this.$subscriptions.add(
      this._dataService.getPaymentPeriod().subscribe({
        next: (response) => {
          if (response?.success) {
            this.paymentPeriod = response?.data;
            if (this.paymentPeriod.length > 0) {
              this.selectedPlanId = this.paymentPeriod[0].id;
              this.isPlanSelected = true;
            }
          } else {
            const errorMessage = response?.message || "authorizationError.error";
            this._toast.showToast(errorMessage, "error");
          }
        },
        error: () => {
          this._toast.showToast("authorizationError.error", "error");
        }
      })
    );
  }

  onPlanSelected(plan: PaymentPeriodDetails): void {
    this.isPlanSelected = true;
    this.selectedPlanId = plan.id;
  }

  setDataToSharedService(): void {
    this._sharedServicesService.setValue('PaymentPeriodId', this.selectedPlanId);
    this._sharedServicesService.setValue('CouponCode', this.couponCode);
    this.submitPluginDetails();
  }

  gobackButton(): void {
    this._router.navigate([`/${this.currentLanguage}/configuration-ui`]);
  }

  submitPluginDetails(): void {
    const pluginDetails = this._sharedServicesService.getAllData();
    this.$subscriptions.add(
      this._dataService.savePluginDetails(pluginDetails).subscribe({
        next: (response) => {
          if (response?.success) {
            const redirectUrl = response?.data.approvalUrl;
            if (redirectUrl) {
              window.location.href = redirectUrl;
              return;
            }
          } else {
            const errorMessage = response?.message || "authorizationError.error";
            this._toast.showToast(errorMessage, "error");
          }
        },
        error: () => {
          this._router.navigate([`/${this.currentLanguage}/payment-status`], {
            queryParams: { success: 'false' },
          });
        }
      })
    );
  }

  checkCoupon(){
    this.$subscriptions.add(
      this._dataService.validateCoupon(this.couponCode).subscribe({
        next: (response) => {
          if (response) {
           this.couponSuccess = 'Coupon applied!.'
           this.couponError = '';
          } else {
            this.couponCode = '';
            this.couponSuccess = '';
            this.couponError = 'Invalid coupon code!.'
          }
        },
        error: () => {
        
        }
      })
    );
  }
}