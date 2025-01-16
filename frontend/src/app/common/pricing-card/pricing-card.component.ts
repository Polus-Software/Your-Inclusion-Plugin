import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-pricing-card',
  imports: [CommonModule, TranslateModule],
  templateUrl: './pricing-card.component.html',
  styleUrl: './pricing-card.component.scss'
})
export class PricingCardComponent implements OnInit {
  private translate = inject(TranslateService);

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);
    console.log(this.descriptions);
    
  }


  @Input() title!: string
  @Input() price!: string
  @Input() buttonText!: string
  @Input() descriptions!: any[]

}
