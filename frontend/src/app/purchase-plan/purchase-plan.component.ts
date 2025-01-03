import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { HeaderComponent } from "../shared/header/header.component";
import { PurchasePlanCardComponent } from "../common/purchase-plan-card/purchase-plan-card.component";
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-purchase-plan',
  imports: [RouterLink, BreadcrumbComponent, HeaderComponent, PurchasePlanCardComponent],
  templateUrl: './purchase-plan.component.html',
  styleUrl: './purchase-plan.component.scss'
})
export class PurchasePlanComponent {
  private authService = inject(AuthService);

  paymentPeriod: { id: number; name: string, validityInDays: number, amount: number }[] = [];

  ngOnInit(): void {
    this.getPaymentPeriod();
  }

  getPaymentPeriod() {
    this.authService.getpaymentPeriod().subscribe((data: any) => {
      this.paymentPeriod = data;
    });
  }

  isSectionVisible = false;
  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  buy = "3"
  isHtmlContent = true;

  durationCardOne = "1 year";
  descriptionCardOne = "Unlimited website pages";
  amountCardOne = "120";

  durationCardTwo = "2 year";
  descriptionCardTwo = "Unlimited website pages";
  amountCardTwo = "200";

  durationCardThree = "Life Time";
  descriptionCardThree = "Unlimited website pages";
  amountCardThree = "450";
  isLimitedDuration = false;

}
