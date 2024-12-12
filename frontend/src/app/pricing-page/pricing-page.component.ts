import { Component } from '@angular/core';
import { PricingCardComponent } from "../common/pricing-card/pricing-card.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pricing-page',
  imports: [PricingCardComponent, CommonModule],
  templateUrl: './pricing-page.component.html',
  styleUrl: './pricing-page.component.scss'
})
export class PricingPageComponent {
  cards = [
    {
      title: "Small Website",
      price: "490",
      buttonText: "Start your free trial",
      descriptions: ["Unlimited website pages", "Our $10K pledge to you"]
    },
    {
      title: "Small Website",
      price: "490",
      buttonText: "Start your free trial",
      descriptions: ["Unlimited website pages", "Our $10K pledge to you", "Unlimited website pages", "Our $10K pledge to you"]
    },
    {
      title: "Small Website",
      price: "490",
      buttonText: "Start your free trial",
      descriptions: ["Unlimited website pages", "Our $10K pledge to you"]
    },
  ]
}
