import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-pricing-card',
  imports: [CommonModule, TranslateModule],
  templateUrl: './pricing-card.component.html',
  styleUrl: './pricing-card.component.scss'
})
export class PricingCardComponent {

  @Input() title!: string
  @Input() price!: string
  @Input() buttonText!: string
  @Input() descriptions!: any[]

}
