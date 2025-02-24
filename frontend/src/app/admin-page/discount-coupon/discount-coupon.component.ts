import { CommonModule, registerLocaleData } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminHeaderComponent } from "../admin-header/admin-header.component";
import localeDe from '@angular/common/locales/de';


interface Coupon {
  code: string;
  oneTime: boolean;
  active: boolean;
  amount: number;
}

@Component({
  selector: 'app-discount-coupon',
  imports: [CommonModule, FormsModule, AdminHeaderComponent],
  templateUrl: './discount-coupon.component.html',
  styleUrl: './discount-coupon.component.scss'
})
export class DiscountCouponComponent {
  constructor() {
    registerLocaleData(localeDe);
  }

  couponCode: string = '';
  couponAmount: number | null = null;
  oneTime: boolean = false;
  coupons: Coupon[] = [];

  // Pagination properties
  itemsPerPage: number = 10;
  currentPage: number = 1;

  // Returns the coupons for the current page.
  get paginatedCoupons(): Coupon[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.coupons.slice(start, start + this.itemsPerPage);
  }

  // Computes the total number of pages.
  get totalPages(): number {
    return Math.ceil(this.coupons.length / this.itemsPerPage) || 1;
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

  addCoupon(): void {
    if (!this.couponCode.trim()) {
      return;
    }
    const newCoupon: Coupon = {
      code: this.couponCode.trim(),
      oneTime: this.oneTime,
      active: true,
      amount: this.couponAmount === null ? 0 : this.couponAmount
    };
    this.coupons.push(newCoupon);
    // Update the current page to the last page to show the new coupon.
    this.currentPage = this.totalPages;

    // Reset the form fields.
    this.couponCode = '';
    this.couponAmount = null;
    this.oneTime = false;
  }

  toggleCouponStatus(coupon: Coupon): void {
    coupon.active = !coupon.active;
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
