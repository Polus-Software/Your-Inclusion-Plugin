import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminHeaderComponent } from '../admin-header/admin-header.component';
import { DiscountCoupon, DiscountCouponResponse, DiscountType } from '../admin.interface';
import { Subscription } from 'rxjs';
import { AdminService } from '../admin.service';
import { ToastServiceService } from '../../services/toast-service.service';

@Component({
	selector: 'app-discountCoupon',
	templateUrl: './discountCoupon.component.html',
	imports: [CommonModule, FormsModule, AdminHeaderComponent],
	styleUrls: ['./discountCoupon.component.scss']
})
export class DiscountCouponComponent implements OnInit, OnDestroy {
	$subscription = new Subscription();
	discountCoupon: DiscountCoupon = { name: '', expiryDate: new Date().toISOString().split('T')[0], id: 0, discountType: DiscountType.Percentage, discountValue: 0, oneTimeUse: false, active: false }
	discountCouponList: DiscountCoupon[] = [];
	discountType = DiscountType;
	isEdit = false;
	mandatoryList = new Map();
	itemsPerPage: number = 10;
	currentPage: number = 1;

	constructor(private _adminService: AdminService, private _toasterService: ToastServiceService) { }

	ngOnInit() {
		this.loadDiscountDetails();
	}

	ngOnDestroy(): void {
		this.$subscription.unsubscribe();
	}

	private loadDiscountDetails(): void {
		this.$subscription.add(this._adminService.getDiscountCoupons().subscribe({
			next: (value: DiscountCouponResponse) => {
				this.discountCouponList = value.data;
			},
			error: (error) => {
				console.log(error);
			}
		}));
	}

	addDiscountCoupon(): void {
		this.mandatoryList.clear();
		this.discountCouponValidation();
		if (!this.mandatoryList.size) {
			this.$subscription.add(this._adminService.addDiscountCoupon(this.discountCoupon).subscribe({
				next: (value: DiscountCoupon) => {
					this.discountCouponList.push(value);
					this.clearDetails();
					this._toasterService.showToast('Added Successfully', 'success');
				},
				error: (error) => {
					this._toasterService.showToast('Something went wrong, Please try again', 'error');
				}
			}));
		}
	}

	private discountCouponValidation(): void {
		if (!this.discountCoupon.name) {
			this.mandatoryList.set('CouponName', 'Please Enter Coupon Name.');
		}
		if (!this.discountCoupon.discountValue) {
			this.mandatoryList.set('DiscountValue', 'Please Enter Discount Value.');
		}
	}

	editCoupon(discountCoupon: DiscountCoupon): void {
		this.discountCoupon = { ...discountCoupon };
		this.discountCoupon.expiryDate = this.discountCoupon.expiryDate.split("T")[0];
		this.isEdit = true;
	}

	editDiscountCoupon() {
		this.mandatoryList.clear();
		this.discountCouponValidation();
		if (!this.mandatoryList.size) {
			this.$subscription.add(this._adminService.editDiscountCoupon(this.discountCoupon).subscribe({
				next: (value: DiscountCoupon) => {
					let coupon = this.discountCouponList.find(coupon => coupon.id === this.discountCoupon.id);
					if (coupon) {
						Object.assign(coupon, value);
					}
					this.clearDetails();
					this._toasterService.showToast('Updated Successfully', 'success');
				},
				error: (error) => {
					this._toasterService.showToast('Something went wrong, Please try again', 'error');
				}
			}));
		}
	}
	
	deleteCoupon(couponId: number): void {
		this.$subscription.add(this._adminService.deletedCoupon(couponId).subscribe({
			next: (value: boolean) => {
				if (value) {
					const index = this.discountCouponList.findIndex(coupon => coupon.id === couponId);
					if (index !== -1) {
						this.discountCouponList.splice(index, 1);
					}
					this._toasterService.showToast('Deleted Successfully', 'success');
					this.clearDetails();
				}
			},
			error: (error) => {
				this._toasterService.showToast('Something went wrong, Please try again', 'error');
			}
		}));
	}

	clearDetails(): void {
		this.discountCoupon = { name: '', expiryDate: new Date().toISOString().split('T')[0], id: 0, discountType: DiscountType.Percentage, discountValue: 0, oneTimeUse: false, active: false }
		this.isEdit = false;
	}

	// Returns the coupons for the current page.
	get paginatedDiscountCoupon(): DiscountCoupon[] {
		const START = (this.currentPage - 1) * this.itemsPerPage;
		return this.discountCouponList.slice(START, START + this.itemsPerPage);
	}

	// Computes the total number of pages.
	get totalPages(): number {
		return Math.ceil(this.discountCouponList.length / this.itemsPerPage) || 1;
	}

	// Returns an array of pagination items (numbers and ellipsis)
	get paginationButtons(): (number | string)[] {
		const TOTAL = this.totalPages;
		const CURRENT = this.currentPage;

		// If total pages is less than or equal to 5, display them all.
		if (TOTAL <= 5) {
			return Array.from({ length: TOTAL }, (_, i) => i + 1);
		}

		// If current page is near the start: show first three pages, ellipsis, last page.
		if (CURRENT <= 3) {
			return [1, 2, 3, '...', TOTAL];
		}

		// If current page is near the end: show first page, ellipsis, last three pages.
		if (CURRENT >= TOTAL - 2) {
			return [1, '...', TOTAL - 2, TOTAL - 1, TOTAL];
		}

		// Otherwise, show first page, ellipsis, previous page, current, next page, ellipsis, last page.
		return [1, '...', CURRENT - 1, CURRENT, CURRENT + 1, '...', TOTAL];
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
