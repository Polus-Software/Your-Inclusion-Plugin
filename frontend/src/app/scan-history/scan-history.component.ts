import { Component, OnInit } from '@angular/core';
import { DataService } from '../services/data.service.service';
import { Subscription } from 'rxjs';
import { ToastServiceService } from '../services/toast-service.service';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../shared/header/header.component';
import { TranslateModule } from '@ngx-translate/core';

export interface ScanHistoryResponse {
	success: boolean
	data: ScanHistory[]
	message: string
}

export interface ScanHistory {
	id: number
	email: string
	domain: string
	startTime: string
	endTime: string
	resultPath: string
	status: number
}

export enum ScanStatus {
	Pending = 0,
	InProgress = 1,
	Failed = 2,
	Success = 3
}

@Component({
	selector: 'app-scan-history',
	imports: [CommonModule, HeaderComponent, TranslateModule],
	templateUrl: './scan-history.component.html',
	styleUrls: ['./scan-history.component.css']
})
export class ScanHistoryComponent implements OnInit {

	$subScription = new Subscription();
	scanHistoryList: ScanHistory[] = [];
	currentPage: number = 1;
	itemsPerPage: number = 10;
	totalPages: number = 0;
	currentLanguage: string = 'en-US';
	scanStatus = ScanStatus;

	constructor(private _dataService: DataService, private _toasterService: ToastServiceService) { }

	ngOnInit() {
		this.fetchScanHistory();
	}

	fetchScanHistory() {
		this.$subScription.add(
			this._dataService.fetchScanHistoryDetails(this.getUserEmail()).subscribe({
				next: (response: ScanHistoryResponse) => {
					if (response?.success && Array.isArray(response?.data)) {
						this.scanHistoryList = response?.data;
						this.totalPages = Math.ceil(this.scanHistoryList.length / this.itemsPerPage);
					} else {
						this._toasterService.showToast(response?.message, 'error');
					}
				},
				error: (error) => {
					this._toasterService.showToast("Unable to fetch scan history", "error");
				},
			})
		);
	}

	getUserEmail() {
		const userProfile = localStorage.getItem('userProfile');
		if (userProfile) {
			const parsedProfile = JSON.parse(userProfile);
			return parsedProfile.email;
		}
	}

	get displayScanHistory(): ScanHistory[] {
		const start = (this.currentPage - 1) * this.itemsPerPage;
		return this.scanHistoryList.slice(start, start + this.itemsPerPage);
	}

	goToPage(page: number): void {
		if (page >= 1 && page <= this.totalPages) {
			this.currentPage = page;
		}
	}

	nextPage(): void {
		if (this.currentPage < this.totalPages) {
			this.currentPage++;
		}
	}

	previousPage(): void {
		if (this.currentPage > 1) {
			this.currentPage--;
		}
	}

	downloadFile(filePath: string) {
		this._dataService.downloadFile(filePath, this.getUserEmail()).subscribe(blob => {
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.click();
			window.URL.revokeObjectURL(url);
		});
	}
}
