import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PaymentPeriod, PaymentPeriodDetails } from '../../admin-page/admin.interface';



@Component({
  selector: 'app-purchase-plan-card',
  imports: [CommonModule, TranslateModule],
  templateUrl: './purchase-plan-card.component.html',
  styleUrl: './purchase-plan-card.component.scss'
})
export class PurchasePlanCardComponent {

  @Input() planDetails!: PaymentPeriodDetails; 
  @Input() isSelected: boolean = false;
  PaymentPeriod = PaymentPeriod;

  @Output() planSelected = new EventEmitter<void>();

  onSelectPlan() {
    this.planSelected.emit();
  }

  isYear(months: number): boolean {
    return months % 12 === 0;
  }
}
