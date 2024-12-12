import { Component, HostListener } from '@angular/core';
import { InfoCardComponent } from "../common/info-card/info-card.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing-page',
  imports: [
    InfoCardComponent,
    CommonModule
  ],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent {
  cards = [
    {
      heading: "Report",
      title: "Control center for digital accessibility",
      description: "Elevate your digital presence with Site point Report. Scan your entire system and all subsystems for WCAG compliance with ease. You get a comprehensive overview of all issues across your websites, empowering you to address and resolve accessibility challenges efficiently.",
      imageSrc: "assets/Images/info-card-image-one.png",
      buttonText: "Discover site point report",
      swapLayout: false
    },
    {
      heading: "Audit",
      title: "Browser testing software for BITV and WCAG",
      description: "Independently test your website for WCAG compliance. This tool not only identifies areas for improvement, but also provides actionable steps to optimize your site's accessibility. Audit helps you effectively comply with all major standards to stay ahead of the digital inclusion curve.",
      imageSrc: "assets/Images/info-card-image-two.png",
      buttonText: "Discover Site Point Audit",
      swapLayout: true
    },
    {
      heading: "Ally AI assistant",
      title: "Your personal assistant for digital accessibility",
      description: "Meet Ally, your personal AI expert for achieving digital accessibility. Receive detailed reports and real-time improvement suggestions, all while ensuring your data stays private. Experience AI-supported consulting that guides you every step of the way.",
      imageSrc: "assets/Images/info-card-image-three.png",
      buttonText: "Discover Ally AI Assistant",
      swapLayout: false
    },
    {
      heading: "Plain language AI",
      title: "Simplify Complex Text into Clear Content",
      description: "Our AI tool simplifies complex content into easy-to-understand text. Enhance your website's accessibility with real-time text input simplification and improvements, making your content readable for everyone.",
      imageSrc: "assets/Images/info-card-image-four.png",
      buttonText: "Discover Plain language AI",
      swapLayout: true
    },
    {
      heading: "AI Website translation",
      title: "Making content accessible worldwide",
      description: "Easily break down language barriers with our AI website translation. Automatically translate your content into multiple languages, manage revisions from a user-friendly dashboard, and integrate effortlessly for global reach.",
      imageSrc: "assets/Images/info-card-image-five.png",
      buttonText: "Discover AI Website Translation",
      swapLayout: false
    },
    {
      heading: "Assist",
      title: "Assistance software for customizing the web",
      description: "Personalize your accessibility experience with Eye-Able® Assist! It offers over 25 customizable settings to tailor your web experience to individual needs.",
      imageSrc: "assets/Images/info-card-image-six.png",
      buttonText: "Discover Site Point Assist",
      swapLayout: true
    },
    {
      heading: "Workshops & tests",
      title: " Workshops and tests for digital accessibility",
      description: "Equip your team with the skills and knowledge to create inclusive digital environments! As a holistic provider, we offer comprehensive tests according to BITV and WCAG, along with training and workshops on digital accessibility.",
      imageSrc: "assets/Images/info-card-image-seven.png",
      buttonText: "Our Workshops and Tests",
      swapLayout: false
    }
  ]
}
