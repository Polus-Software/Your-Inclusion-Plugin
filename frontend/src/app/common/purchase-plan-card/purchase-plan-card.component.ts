import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';

export interface PaymentPeriod {
  id: number
  name: string
  validityInDays: number
  amount: number
}

@Component({
  selector: 'app-purchase-plan-card',
  imports: [CommonModule, TranslateModule],
  templateUrl: './purchase-plan-card.component.html',
  styleUrl: './purchase-plan-card.component.scss'
})
export class PurchasePlanCardComponent {

  @Input() planDetails!: PaymentPeriod; 
  @Input() isSelected: boolean = false;

  @Output() planSelected = new EventEmitter<void>();

  onSelectPlan() {
    this.planSelected.emit(); // Emit selection event
  }

  isYear(months: number): boolean {
    return months % 12 === 0;
  }
}
