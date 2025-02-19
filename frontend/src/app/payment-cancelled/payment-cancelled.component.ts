import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-payment-cancelled',
  imports: [],
  templateUrl: './payment-cancelled.component.html',
  styleUrl: './payment-cancelled.component.scss'
})
export class PaymentCancelledComponent implements OnInit {
  currentLanguage: string = localStorage.getItem('language') || 'en-US';

  private router = inject(Router);

  ngOnInit(): void {
    setTimeout(() => {
      this.router.navigate([`/${this.currentLanguage}/home`])
    }, 3000)

  }

  redirectPage(){
    this.router.navigate([`/${this.currentLanguage}/home`])
  }
}
