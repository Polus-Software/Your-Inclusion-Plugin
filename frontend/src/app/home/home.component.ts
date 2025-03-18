import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { LandingPageComponent } from "../landing-page/landing-page.component";
import { InfoCardComponent } from "../common/info-card/info-card.component";
import { AboutPageComponent } from "../about-page/about-page.component";
import { PricingPageComponent } from "../pricing-page/pricing-page.component";
import { ContactPageComponent } from "../contact-page/contact-page.component";
import { FooterComponent } from "../shared/footer/footer.component";
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

interface Card {
  heading: string;
  title: string;
  description: string;
  imageSrc: string;
  buttonText: string;
  swapLayout: boolean;
  visible: boolean;
}

@Component({
  selector: 'app-home',
  imports: [HeaderComponent, LandingPageComponent, InfoCardComponent, AboutPageComponent, PricingPageComponent, ContactPageComponent, FooterComponent, CommonModule, TranslateModule
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

  cards: Card[] = [
    {
      heading: 'info_card.report.heading',
      title: 'info_card.report.title',
      description: 'info_card.report.description',
      imageSrc: "assets/Images/info-card-image-one.png",
      buttonText: 'info_card.report.buttonText',
      swapLayout: false,
      visible: false
    },
    {
      heading: 'info_card.audit.heading',
      title: 'info_card.audit.title',
      description: 'info_card.audit.description',
      imageSrc: "assets/Images/info-card-image-two.png",
      buttonText: 'info_card.audit.buttonText',
      swapLayout: true,
      visible: false
    },
    {
      heading: 'info_card.allyAI.heading',
      title: 'info_card.allyAI.title',
      description: 'info_card.report.description',
      imageSrc: "assets/Images/info-card-image-three.png",
      buttonText: 'info_card.report.buttonText',
      swapLayout: false,
      visible: false
    },
    {
      heading: 'info_card.plainLanguageAI.heading',
      title: 'info_card.plainLanguageAI.title',
      description: 'info_card.plainLanguageAI.description',
      imageSrc: "assets/Images/info-card-image-four.png",
      buttonText: 'info_card.plainLanguageAI.buttonText',
      swapLayout: true,
      visible: false
    },
    {
      heading: 'info_card.aiTranslation.heading',
      title: 'info_card.aiTranslation.title',
      description: 'info_card.aiTranslation.description',
      imageSrc: "assets/Images/info-card-image-five.png",
      buttonText: 'info_card.aiTranslation.buttonText',
      swapLayout: false,
      visible: false
    },
    {
      heading: 'info_card.assist.heading',
      title: 'info_card.assist.title',
      description: 'info_card.assist.description',
      imageSrc: "assets/Images/info-card-image-six.png",
      buttonText: 'info_card.assist.buttonText',
      swapLayout: true,
      visible: false
    },
    {
      heading: 'info_card.workshopsAndTests.heading',
      title: 'info_card.workshopsAndTests.title',
      description: 'info_card.workshopsAndTests.description',
      imageSrc: "assets/Images/info-card-image-seven.png",
      buttonText: 'info_card.workshopsAndTests.buttonText',
      swapLayout: false,
      visible: false
    }
  ]

}