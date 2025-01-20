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
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);
  }


  cards = [
    {
      title: "Pricing Page.cards.small_website.title",
      price: "Pricing Page.cards.small_website.price",
      buttonText: "Pricing Page.cards.small_website.buttonText",
      descriptions: ["Pricing Page.cards.small_website.description.itemOne", "Pricing Page.cards.small_website.description.itemTwo"]
    },
    {
      title: "Pricing Page.cards.medium_website.title",
      price: "Pricing Page.cards.medium_website.price",
      buttonText: "Pricing Page.cards.medium_website.buttonText",
      descriptions: ["Pricing Page.cards.medium_website.description.itemOne", "Pricing Page.cards.medium_website.description.itemTwo", "Pricing Page.cards.medium_website.description.itemThree", "Pricing Page.cards.medium_website.description.itemFour"]
    },
    {
      title: "Pricing Page.cards.large_website.title",
      price: "Pricing Page.cards.large_website.price",
      buttonText: "Pricing Page.cards.large_website.buttonText",
      descriptions: ["Pricing Page.cards.large_website.description.itemOne", "Pricing Page.cards.large_website.description.itemTwo"]
    },
  ]
}
