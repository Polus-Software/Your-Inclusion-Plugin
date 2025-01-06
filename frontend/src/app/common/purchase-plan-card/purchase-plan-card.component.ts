import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-purchase-plan-card',
  imports: [CommonModule],
  templateUrl: './purchase-plan-card.component.html',
  styleUrl: './purchase-plan-card.component.scss'
})
export class PurchasePlanCardComponent {
  @Input() planDetails: { id: number; name: string, validityInDays: number, amount: number }[] = [];
  
  @Output() planSelected = new EventEmitter<{ id: number; name: string; validityInDays: number; amount: number }>();

  onSelectPlan(plan: { id: number; name: string; validityInDays: number; amount: number }) {
    this.planSelected.emit(plan); 
  }
}
