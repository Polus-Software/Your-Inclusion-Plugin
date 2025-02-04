import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { LandingPageComponent } from "../landing-page/landing-page.component";
import { InfoCardComponent } from "../common/info-card/info-card.component";
import { AboutPageComponent } from "../about-page/about-page.component";
import { PricingPageComponent } from "../pricing-page/pricing-page.component";
import { ContactPageComponent } from "../contact-page/contact-page.component";
import { FooterComponent } from "../shared/footer/footer.component";
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-home',
  imports: [HeaderComponent, LandingPageComponent, InfoCardComponent, AboutPageComponent, PricingPageComponent, ContactPageComponent, FooterComponent, CommonModule, TranslateModule
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {

  private translate = inject(TranslateService);

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);
  }


  cards = [
    {
      heading: 'Info Card.report.heading',
      title: 'Info Card.report.title',
      description: 'Info Card.report.description',
      imageSrc: "assets/Images/info-card-image-one.png",
      buttonText: 'Info Card.report.buttonText',
      swapLayout: false,
      visible: false
    },
    {
      heading: 'Info Card.audit.heading',
      title: 'Info Card.audit.title',
      description: 'Info Card.audit.description',
      imageSrc: "assets/Images/info-card-image-two.png",
      buttonText: 'Info Card.audit.buttonText',
      swapLayout: true,
      visible: false
    },
    {
      heading: 'Info Card.allyAI.heading',
      title: 'Info Card.allyAI.title',
      description: 'Info Card.report.description',
      imageSrc: "assets/Images/info-card-image-three.png",
      buttonText: 'Info Card.report.buttonText',
      swapLayout: false,
      visible: false
    },
    {
      heading: 'Info Card.plainLanguageAI.heading',
      title: 'Info Card.plainLanguageAI.title',
      description: 'Info Card.plainLanguageAI.description',
      imageSrc: "assets/Images/info-card-image-four.png",
      buttonText: 'Info Card.plainLanguageAI.buttonText',
      swapLayout: true,
      visible: false
    },
    {
      heading: 'Info Card.aiTranslation.heading',
      title: 'Info Card.aiTranslation.title',
      description: 'Info Card.aiTranslation.description',
      imageSrc: "assets/Images/info-card-image-five.png",
      buttonText: 'Info Card.aiTranslation.buttonText',
      swapLayout: false,
      visible: false
    },
    {
      heading: 'Info Card.assist.heading',
      title: 'Info Card.assist.title',
      description: 'Info Card.assist.description',
      imageSrc: "assets/Images/info-card-image-six.png",
      buttonText: 'Info Card.assist.buttonText',
      swapLayout: true,
      visible: false
    },
    {
      heading: 'Info Card.workshopsAndTests.heading',
      title: 'Info Card.workshopsAndTests.title',
      description: 'Info Card.workshopsAndTests.description',
      imageSrc: "assets/Images/info-card-image-seven.png",
      buttonText: 'Info Card.workshopsAndTests.buttonText',
      swapLayout: false,
      visible: false
    }
  ]
}
