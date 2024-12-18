import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-purchase-plan-card',
  imports: [CommonModule],
  templateUrl: './purchase-plan-card.component.html',
  styleUrl: './purchase-plan-card.component.scss'
})
export class PurchasePlanCardComponent {
  @Input() duration!: string
  @Input() description!: string
  @Input() amount!: string
  @Input() isLimitedDuration : boolean = true;
}
