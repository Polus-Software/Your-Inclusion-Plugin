import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { SpinnerServicesService } from '../../services/spinner-services.service';
import { ToastServiceService } from '../../services/toast-service.service';
import { CommonModule, DatePipe, DecimalPipe, registerLocaleData } from '@angular/common';
import { FormsModule } from '@angular/forms';
import localeDe from '@angular/common/locales/de';
import { Pagination, Payment, PAYMENT_STATUS_MAP } from '../admin.interface';
import { AdminService } from '../admin.service';

@Component({
	selector: 'app-transaction-list',
	imports: [CommonModule, FormsModule, DecimalPipe],
	templateUrl: './transaction-list.component.html',
	styleUrl: './transaction-list.component.scss'
})
export class TransactionListComponent implements OnInit {
	payments: Payment[] = [];
	filteredPayments: Payment[] = [];
	pagination: Pagination = {
		pageNumber: 1,
		pageSize: 10,
		totalCount: 0,
		totalPages: 0,
	};
	statuses = ['Success', 'Failed', 'Pending'];
	filters = {
		statuses: [] as string[],
		fromDate: '',
		toDate: '',
	};

	constructor(private _adminService: AdminService, private _spinnerService: SpinnerServicesService,
		private _toasterService: ToastServiceService, private _datePipe: DatePipe) {
		registerLocaleData(localeDe);
	}

	ngOnInit(): void {
		this.getPayments();
	}

	getPayments(pageNumber: number = 1, pageSize: number = 10) {
		this._spinnerService.showLoading();
		this._adminService.getAdminPayment(pageNumber, pageSize).subscribe({
			next: (response) => {
				if (response?.data?.items && Array.isArray(response.data.items)) {
					this._spinnerService.hideLoading();					
					this.payments = response.data.items.map((order: any) => ({
						transactionId: order.transationId,
						pluginDetailId: order.pluginDetailId,
						totalAmount: order.totalAmount,
						paymentStatus:  PAYMENT_STATUS_MAP[order.paymentStatus] || 'Unknown',
						createdOn: new Date(order.createdOn),
					}));
					this.filteredPayments = [...this.payments];
					this.pagination.pageNumber = response.data.pageNumber;
					this.pagination.pageSize = response.data.pageSize;
					this.pagination.totalCount = response.data.totalCount;
					this.pagination.totalPages = Math.ceil(response.data.totalCount / response.data.pageSize);
					// Generate an array of page numbers
					this.pagination.pageNumbers = Array.from(
						{ length: this.pagination.totalPages },
						(_, i) => i + 1
					);
				} else {
					this._spinnerService.hideLoading();
					this._toasterService.showToast(response?.message || "Something went wrong, Please try again", "error");
				}
			},
			error: () => {
				this._spinnerService.hideLoading();
				this._toasterService.showToast("Something went wrong, Please try again", "error");
			},
		});
	}

	applyFilters() {
		const fromDate = this.filters.fromDate ? new Date(this.filters.fromDate) : null;
		const toDate = this.filters.toDate ? new Date(this.filters.toDate) : null;
		this.filteredPayments = this.payments.filter((payment) => {
			const matchesStatus =
				this.filters.statuses.length === 0 ||
				this.filters.statuses.includes(payment.paymentStatus);
			const matchesDate =
				(!fromDate || payment.createdOn >= fromDate) &&
				(!toDate || payment.createdOn <= toDate);
			return matchesStatus && matchesDate;
		});
	}

	toggleStatusFilter(status: string, event: Event) {
		const checkbox = event.target as HTMLInputElement;
		if (checkbox.checked) {
			this.filters.statuses.push(status);
		} else {
			this.filters.statuses = this.filters.statuses.filter((s) => s !== status);
		}
		this.applyFilters();
	}

	goToPage(page: number) {
		if (page >= 1 && page <= this.pagination.totalPages) {
			this.getPayments(page, this.pagination.pageSize); // Fetch data for the selected page
		}
	}

}
