import { Component, inject, OnInit } from '@angular/core';
import { PricingCardComponent } from "../common/pricing-card/pricing-card.component";
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-pricing-page',
  imports: [PricingCardComponent, CommonModule, TranslateModule],
  templateUrl: './pricing-page.component.html',
  styleUrl: './pricing-page.component.scss'
})
export class PricingPageComponent implements OnInit {

  private translate = inject(TranslateService);

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);
  }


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
