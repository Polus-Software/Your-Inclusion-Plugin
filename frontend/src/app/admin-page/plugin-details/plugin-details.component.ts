import { Component, OnDestroy, OnInit } from '@angular/core';
import { ToastServiceService } from '../../services/toast-service.service';
import { CommonModule } from '@angular/common';
import { Pagination, PluginDetails } from '../admin.interface';
import { AdminService } from '../admin.service';
import { Subscription } from 'rxjs';
@Component({
	selector: 'app-plugin-details',
	imports: [CommonModule],
	templateUrl: './plugin-details.component.html',
	styleUrl: './plugin-details.component.scss'
})
export class PluginDetailsComponent implements OnInit, OnDestroy {
	$subscription = new Subscription();
	pluginDetails: PluginDetails[] = [];
	pagination: Pagination = {
		pageNumber: 1,
		pageSize: 10,
		totalCount: 0,
		totalPages: 0,
	};

	constructor(private _adminService: AdminService, private toasterService: ToastServiceService) { }

	ngOnInit(): void {
		this.getPluginDetails();
	}

	ngOnDestroy(): void {
		this.$subscription.unsubscribe();
	}

	private getPluginDetails(pageNumber: number = 1, pageSize: number = 10) {
		this.$subscription.add(this._adminService.getAdminPluginDetails(pageNumber, pageSize).subscribe({
			next: (response) => {
				if (response?.success && Array.isArray(response.data.items)) {
					this.pluginDetails = response.data.items.map((plugin: PluginDetails) => ({
						id: plugin.id,
						userId: plugin.userId,
						websiteUrl: plugin.websiteUrl,
						createdOn: new Date(plugin.createdOn),
						endDate: new Date(plugin.endDate),
					}));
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
					this.toasterService.showToast(response?.message || "Something went wrong, Please try again", "error");
				}
			},
			error: () => {
				this.toasterService.showToast("Something went wrong, Please try again", "error");
			},
		}));
	}

	goToPage(page: number) {
		if (page >= 1 && page <= this.pagination.totalPages) {
			this.getPluginDetails(page, this.pagination.pageSize); // Fetch data for the selected page
		}
	}

}
