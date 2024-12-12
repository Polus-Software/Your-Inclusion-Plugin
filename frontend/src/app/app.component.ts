import { Component } from '@angular/core';
import { HeaderComponent } from "./shared/header/header.component";
import { LandingPageComponent } from "./landing-page/landing-page.component";
import { AboutPageComponent } from "./about-page/about-page.component";
import { PricingPageComponent } from "./pricing-page/pricing-page.component";
import { ContactPageComponent } from "./contact-page/contact-page.component";
import { FooterComponent } from "./shared/footer/footer.component";

@Component({
  selector: 'app-root',
  imports: [HeaderComponent, LandingPageComponent, AboutPageComponent, PricingPageComponent, ContactPageComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'your-inclusion-web';
}
