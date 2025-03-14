import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';
import { PaymentPeriod } from '../../admin-page/payment-period/payment-period.interface';

export interface PaymentPeriodDetails {
  id: number
  name: string
  validityInDays: number
  amount: number
  period: PaymentPeriod
}

@Component({
  selector: 'app-purchase-plan-card',
  imports: [CommonModule, TranslateModule],
  templateUrl: './purchase-plan-card.component.html',
  styleUrl: './purchase-plan-card.component.scss'
})
export class PurchasePlanCardComponent implements OnInit {

  private translate = inject(TranslateService);

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);    
  }

  @Input() planDetails!: PaymentPeriodDetails; 
  @Input() isSelected: boolean = false;
  PaymentPeriod = PaymentPeriod;

  @Output() planSelected = new EventEmitter<void>();

  onSelectPlan() {
    this.planSelected.emit(); // Emit selection event
  }

  isYear(months: number): boolean {
    return months % 12 === 0;
  }
}
