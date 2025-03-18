import { Component, OnInit } from '@angular/core';
import { PricingCardComponent } from "../common/pricing-card/pricing-card.component";
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

interface PricingCard {
  title: string;
  price: string;
  buttonText: string;
  descriptions: string[];
}


@Component({
  selector: 'app-pricing-page',
  imports: [PricingCardComponent, CommonModule, TranslateModule],
  templateUrl: './pricing-page.component.html',
  styleUrl: './pricing-page.component.scss'
})
export class PricingPageComponent {
  cards: PricingCard[] = [
    {
      title: "pricing_page.cards.small_website.title",
      price: "pricing_page.cards.small_website.price",
      buttonText: "pricing_page.cards.small_website.buttonText",
      descriptions: [
        "pricing_page.cards.small_website.description.itemOne",
        "pricing_page.cards.small_website.description.itemTwo"
      ]
    },
    {
      title: "pricing_page.cards.medium_website.title",
      price: "pricing_page.cards.medium_website.price",
      buttonText: "pricing_page.cards.medium_website.buttonText",
      descriptions: [
        "pricing_page.cards.medium_website.description.itemOne",
        "pricing_page.cards.medium_website.description.itemTwo",
        "pricing_page.cards.medium_website.description.itemThree",
        "pricing_page.cards.medium_website.description.itemFour"
      ]
    },
    {
      title: "pricing_page.cards.large_website.title",
      price: "pricing_page.cards.large_website.price",
      buttonText: "pricing_page.cards.large_website.buttonText",
      descriptions: [
        "pricing_page.cards.large_website.description.itemOne",
        "pricing_page.cards.large_website.description.itemTwo"
      ]
    },
  ];

}
