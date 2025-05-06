import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminHeaderComponent } from "../admin-header/admin-header.component";
import { CommonModule, registerLocaleData} from '@angular/common';
import { Subscription } from 'rxjs';
import { ToastServiceService } from '../../services/toast-service.service';
import { AdminService } from '../admin.service';
import { PaymentPeriod, PaymentPeriodDetails } from '../admin.interface';
import localeDe from '@angular/common/locales/de';
@Component({
	selector: 'app-payment-period',
	templateUrl: './payment-period.component.html',
	imports: [CommonModule, FormsModule, AdminHeaderComponent],
	styleUrls: ['./payment-period.component.scss']
})
export class PaymentPeriodComponent implements OnInit, OnDestroy {
	mandatoryList = new Map();
	$subScription = new Subscription();
	isEdit = false;
	paymentPeriods: PaymentPeriodDetails[] = [];
	newPaymentPeriod: PaymentPeriodDetails = { id: 0, name: '', validityInDays: 0, amount: 0, period: PaymentPeriod.None };
	itemsPerPage: number = 10;
	currentPage: number = 1;
	PaymentPeriod = PaymentPeriod;

	ngOnInit(): void {
		this.loadPaymentPeriods();
	}
	constructor(private _adminService: AdminService, private _toasterService: ToastServiceService) { 
		registerLocaleData(localeDe);
	}
	ngOnDestroy(): void {
		this.$subScription.unsubscribe();
	}

	private loadPaymentPeriods(): void {
		this.$subScription.add(this._adminService.getAllPaymentPeriodDetails().subscribe({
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
			this.$subScription.add(this._adminService.addPaymentPeriod(this.newPaymentPeriod).subscribe({
				next: (value: PaymentPeriodDetails) => {
					this.paymentPeriods.push(value);
					this.newPaymentPeriod = { id: 0, name: '', validityInDays: 0, amount: 0, period: PaymentPeriod.None };
					this._toasterService.showToast('Added Successfully', 'success');
				},
				error: (error) => {
					this._toasterService.showToast('Something went wrong, Please try again', 'error');
				}
			}));
		}
	}

	editPaymentPeriod(): void {
		this.mandatoryList.clear();
		this.paymentPeriodValidation();
		if (!this.mandatoryList.size) {
			this.$subScription.add(this._adminService.editPaymentPeriod(this.newPaymentPeriod).subscribe({
				next: (value: PaymentPeriodDetails) => {
					let period = this.paymentPeriods.find(period => period.id === this.newPaymentPeriod.id);
					if (period) {
						Object.assign(period, value); // Updates all fields
					}
					this.newPaymentPeriod = { id: 0, name: '', validityInDays: 0, amount: 0, period: PaymentPeriod.None };
					this._toasterService.showToast('Updated Successfully', 'success');
				},
				error: (error) => {
					this._toasterService.showToast('Something went wrong, Please try again', 'error');
				}
			}));
		}
	}

	deletePaymentPeriod(periodId: number): void {
		this.$subScription.add(this._adminService.deletePaymentPeriod(periodId).subscribe({
			next: (value: boolean) => {
				if (value) {
					const index = this.paymentPeriods.findIndex(period => period.id === periodId);
					if (index !== -1) {
						this.paymentPeriods.splice(index, 1);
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

	editPeriod(paymentPeriod: PaymentPeriodDetails) {
		this.newPaymentPeriod  = { ...paymentPeriod };
		this.isEdit = true;
	}

	editCancel() {
		this.newPaymentPeriod = { id: 0, name: '', validityInDays: 0, amount: 0, period: PaymentPeriod.None };
		this.isEdit = false;
	}

	clearDetails(): void {
		this.newPaymentPeriod = { id: 0, name: '', validityInDays: 0, amount: 0, period: PaymentPeriod.None };
		this.isEdit = false;
	}

	private paymentPeriodValidation(): void {
		if (!this.newPaymentPeriod.name) {
			this.mandatoryList.set('periodName', 'Please enter Name.');
		}
		if (!this.newPaymentPeriod.validityInDays && this.newPaymentPeriod.period !== 3) {
			this.mandatoryList.set('periodValidity', 'Please enter Validity.');
		}
		if (!this.newPaymentPeriod.amount) {
			this.mandatoryList.set('periodAmount', 'Please enter Amount.');
		}
	}

	// Returns the coupons for the current page.
	get paginatedPaymentPeriods(): PaymentPeriodDetails[] {
		const START = (this.currentPage - 1) * this.itemsPerPage;
		return this.paymentPeriods.slice(START, START + this.itemsPerPage);
	}

	// Computes the total number of pages.
	get totalPages(): number {
		return Math.ceil(this.paymentPeriods.length / this.itemsPerPage) || 1;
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
