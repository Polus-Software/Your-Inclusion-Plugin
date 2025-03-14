import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminHeaderComponent } from "../admin-header/admin-header.component";
import { CommonModule, registerLocaleData } from '@angular/common';
import { PaymentPeriodDetails, PaymentPeriod } from './payment-period.interface';
import { AuthService } from '../../services/auth.service';
import localeDe from '@angular/common/locales/de';
import { Subscription } from 'rxjs';
import { ToastServiceService } from '../../services/toast-service.service';



@Component({
  selector: 'app-payment-period',
  templateUrl: './payment-period.component.html',
  imports: [CommonModule, FormsModule, AdminHeaderComponent],
  styleUrls: ['./payment-period.component.scss']
})
export class PaymentPeriodComponent implements OnInit {
  private _authService = inject(AuthService);
  private _toastService = inject(ToastServiceService);
  mandatoryList = new Map();
  $subscriptions: Subscription[] = [];
  isEdit = false;
  PaymentPeriod = PaymentPeriod;

  constructor() {
    registerLocaleData(localeDe);
  }

  paymentPeriods: PaymentPeriodDetails[] = [];
  
  newPaymentPeriod: PaymentPeriodDetails = { id: 0, name: '', validityInDays: 0, amount: 0, period: PaymentPeriod.None };


  ngOnInit(): void {
    this.loadPaymentPeriods();
  }

  private loadPaymentPeriods(): void {
  this.$subscriptions.push(this._authService.getAllPaymentPeriodDetails().subscribe({
    next: (value: PaymentPeriodDetails[]) => {
      this.paymentPeriods = value;
    },
    error: (error) => {
      console.log(error);
    }
  }));
    
  }

  addPaymentPeriod(): void {
    this.mandatoryList.clear();
    this.paymentPeriodValidation();
    if (!this.mandatoryList.size) {
      this.$subscriptions.push(this._authService.addPaymentPeriod(this.newPaymentPeriod).subscribe({
        next: (value: PaymentPeriodDetails) => {
         this.paymentPeriods.push(value);
         this.newPaymentPeriod = { id: 0, name: '', validityInDays: 0, amount: 0 , period: PaymentPeriod.None};
         this._toastService.showToast('Added Successfully', 'success');
        },
        error: (error) => {
          this._toastService.showToast('Something went wrong, Please try again', 'error');
        }
      }));
    }
  }

  editPaymentPeriod(): void {
    this.mandatoryList.clear();
    this.paymentPeriodValidation();
    if (!this.mandatoryList.size) {
      this.$subscriptions.push(this._authService.editPaymentPeriod(this.newPaymentPeriod).subscribe({
        next: (value: PaymentPeriodDetails) => {
          let period = this.paymentPeriods.find(period => period.id === this.newPaymentPeriod.id);
          if (period) {
            Object.assign(period, value); // Updates all fields
          }
          this.newPaymentPeriod = { id: 0, name: '', validityInDays: 0, amount: 0, period: PaymentPeriod.None };
          this._toastService.showToast('Updated Successfully', 'success');
        },
        error: (error) => {
          this._toastService.showToast('Something went wrong, Please try again', 'error');
        }
      }));
    }
  }

  deletePaymentPeriod(periodId: number): void {
    this.$subscriptions.push(this._authService.deletePaymentPeriod(periodId).subscribe({
      next: (value: any) => {
        console.log(value);
        if (value) {
          const index = this.paymentPeriods.findIndex(period => period.id === periodId);
          if (index !== -1) {
            this.paymentPeriods.splice(index, 1);          
          }
          this._toastService.showToast('Deleted Successfully', 'success');
        }
      },
      error: (error) => {
        this._toastService.showToast('Something went wrong, Please try again', 'error');
      }
    }));
  }

  editPeriod(PaymentPeriod : PaymentPeriodDetails){
    this.newPaymentPeriod.id = PaymentPeriod.id;
    this.newPaymentPeriod.name = PaymentPeriod.name;
    this.newPaymentPeriod.validityInDays = PaymentPeriod.validityInDays;
    this.newPaymentPeriod.amount = PaymentPeriod.amount;
    this.isEdit = true;
  }

  editCancel(){
    this.newPaymentPeriod = { id: 0, name: '', validityInDays: 0, amount: 0, period: PaymentPeriod.None };
    this.isEdit = false;
  }

  private paymentPeriodValidation(): void {
    if (!this.newPaymentPeriod.name) {
        this.mandatoryList.set('periodName', 'Please enter Name.');
    }
    if (!this.newPaymentPeriod.validityInDays) {
        this.mandatoryList.set('periodValidity', 'Please enter Validity.');
    }
    if (!this.newPaymentPeriod.amount) {
        this.mandatoryList.set('periodAmount', 'Please enter Amount.');
    }
}

  // Pagination properties
  itemsPerPage: number = 10;
  currentPage: number = 1;

  // Returns the coupons for the current page.
  get paginatedPaymentPeriods(): PaymentPeriodDetails[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.paymentPeriods.slice(start, start + this.itemsPerPage);
  }

  // Computes the total number of pages.
  get totalPages(): number {
    return Math.ceil(this.paymentPeriods.length / this.itemsPerPage) || 1;
  }

  // Returns an array of pagination items (numbers and ellipsis)
  get paginationButtons(): (number | string)[] {
    const total = this.totalPages;
    const current = this.currentPage;

    // If total pages is less than or equal to 5, display them all.
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    // If current page is near the start: show first three pages, ellipsis, last page.
    if (current <= 3) {
      return [1, 2, 3, '...', total];
    }

    // If current page is near the end: show first page, ellipsis, last three pages.
    if (current >= total - 2) {
      return [1, '...', total - 2, total - 1, total];
    }

    // Otherwise, show first page, ellipsis, previous page, current, next page, ellipsis, last page.
    return [1, '...', current - 1, current, current + 1, '...', total];
  }

  // Helper method to set currentPage ensuring type safety.
  setPage(page: number | string): void {
    if (typeof page === 'number') {
      this.currentPage = page;
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }
}
