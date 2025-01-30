import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { HeaderComponent } from "../shared/header/header.component";
import { PurchasePlanCardComponent } from "../common/purchase-plan-card/purchase-plan-card.component";
import { AuthService } from '../services/auth.service';
import { SharedServicesService } from '../services/shared-services.service';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { ToastServiceService } from '../services/toast-service.service';
import { SpinnerServicesService } from '../services/spinner-services.service';

@Component({
  selector: 'app-purchase-plan',
  imports: [BreadcrumbComponent, HeaderComponent, PurchasePlanCardComponent, CommonModule, TranslateModule],
  templateUrl: './purchase-plan.component.html',
  styleUrl: './purchase-plan.component.scss'
})
export class PurchasePlanComponent implements OnInit {

  isSectionVisible = false;

  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  buy = "3"
  isHtmlContent = true;

  selectedPlanId: number = 0;
  isPlanSelected = false;
  currentLanguage: string = 'en-US';


  private authService = inject(AuthService);
  private sharedServicesService = inject(SharedServicesService);
  private router = inject(Router);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);
  private toast = inject(ToastServiceService);
  private spinnerService = inject(SpinnerServicesService)


  paymentPeriod: { id: number; name: string, validityInDays: number, amount: number }[] = [];

  ngOnInit(): void {
    this.getPaymentPeriod();
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }

  getPaymentPeriod() {
    this.authService.getPaymentPeriod().subscribe({
      next: (response) => {
        if (response?.success) {
          this.paymentPeriod = response?.data;
          if (this.paymentPeriod.length > 0) {
            this.selectedPlanId = this.paymentPeriod[0].id;
            this.isPlanSelected = true;
          }
        } else {
          const errorMessage = response?.message || "authorizationError.error";
          this.toast.showToast(errorMessage, "error");
        }
      },
      error: (error) => {
        this.toast.showToast("authorizationError.error", "error");
      }
    });
  }

  onPlanSelected(plan: { id: number; name: string; validityInDays: number; amount: number }) {
    this.isPlanSelected = true;
    this.selectedPlanId = plan.id;
  }

  setDataToSharedService() {
    this.sharedServicesService.setValue('PaymentPeriodId', this.selectedPlanId);
    this.submitPluginDetails();
  }

  gobackButton() {
    this.router.navigate([`/${this.currentLanguage}/configuration-ui`]);
  }

  submitPluginDetails() {
    this.spinnerService.showLoading();
    const pluginDetails = this.sharedServicesService.getAllData();
    this.authService.savePluginDetails(pluginDetails).subscribe({
      next: (response) => {
        if (response?.success) {
          const redirectUrl = response?.data.approvalUrl;
          this.spinnerService.hideLoading();
          if (redirectUrl) {
            window.location.href = redirectUrl;
            return;
          }
        } else {
          this.spinnerService.hideLoading();
          const errorMessage = response?.message || "authorizationError.error";
          this.toast.showToast(errorMessage, "error");
        }
      },
      error: (error) => {
        this.spinnerService.hideLoading();
        this.router.navigate([`/${this.currentLanguage}/payment-status`], {
          queryParams: { success: 'false' },
        });
      }
    });
  }

  
}
