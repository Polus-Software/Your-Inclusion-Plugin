import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { HeaderComponent } from "../shared/header/header.component";
import { PurchasePlanCardComponent } from "../common/purchase-plan-card/purchase-plan-card.component";

@Component({
  selector: 'app-purchase-plan',
  imports: [RouterLink, BreadcrumbComponent, HeaderComponent, PurchasePlanCardComponent],
  templateUrl: './purchase-plan.component.html',
  styleUrl: './purchase-plan.component.scss'
})
export class PurchasePlanComponent {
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
  amountCardThree= "450";
  isLimitedDuration  = false;

}
