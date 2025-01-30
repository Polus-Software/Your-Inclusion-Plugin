import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../services/language-service.service';

@Component({
  selector: 'app-purchase-plan-card',
  imports: [CommonModule, TranslateModule],
  templateUrl: './purchase-plan-card.component.html',
  styleUrl: './purchase-plan-card.component.scss'
})
export class PurchasePlanCardComponent {

  @Input() planDetails!: { id: number; name: string; amount: number; }; @Input() isSelected: boolean = false;

  @Output() planSelected = new EventEmitter<void>();

  onSelectPlan() {
    this.planSelected.emit(); // Emit selection event
  }
}
