import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { HeaderComponent } from "../shared/header/header.component";
import { PurchasePlanCardComponent } from "../common/purchase-plan-card/purchase-plan-card.component";
import { AuthService } from '../services/auth.service';
import { SharedServicesService } from '../services/shared-services.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-purchase-plan',
  imports: [RouterLink, BreadcrumbComponent, HeaderComponent, PurchasePlanCardComponent, CommonModule],
  templateUrl: './purchase-plan.component.html',
  styleUrl: './purchase-plan.component.scss'
})
export class PurchasePlanComponent {

  isSectionVisible = false;

  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  buy = "3"
  isHtmlContent = true;

  selectedPlanId: number = 0;
  isPlanSelected = false;

  private authService = inject(AuthService);
  private sharedServicesService = inject(SharedServicesService);
  private router = inject(Router)

  paymentPeriod: { id: number; name: string, validityInDays: number, amount: number }[] = [];

  ngOnInit(): void {
    this.getPaymentPeriod();
  }

  getPaymentPeriod() {
    this.authService.getPaymentPeriod().subscribe((data: any) => {
      this.paymentPeriod = data;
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

  submitPluginDetails() {
    const pluginDetails = this.sharedServicesService.getAllData();
    this.authService.savePluginDetails(pluginDetails).subscribe((response) => {
      this.router.navigateByUrl("/payment-status?success=true");
    }, (error) => {
      this.router.navigateByUrl("/payment-status?success=false");
    }
    );
  }

}
