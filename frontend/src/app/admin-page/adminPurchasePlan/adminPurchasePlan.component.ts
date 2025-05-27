import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminHeaderComponent } from '../admin-header/admin-header.component';
import { AdminPurchasePlan, Language, UserDetails, userResponse } from '../admin.interface';
import { Subscription } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { DataService } from '../../services/data.service.service';
import { ToastServiceService } from '../../services/toast-service.service';
import { AdminService } from '../admin.service';
import { environment } from '../../../environments/environment';
import { Modal } from 'bootstrap';

@Component({
	selector: 'app-adminPurchasePlan',
	templateUrl: './adminPurchasePlan.component.html',
	imports: [CommonModule, FormsModule, AdminHeaderComponent],
	styleUrls: ['./adminPurchasePlan.component.scss']
})
export class AdminPurchasePlanComponent implements OnInit, OnDestroy {
	$subscription = new Subscription();
	adminPurchasePlan: AdminPurchasePlan = { websiteUrl: '', endDate: new Date().toISOString().split('T')[0], PaymentPeriodId: 0, languageIsoCode: '', colorCode: '#393636', userId: 0, id: 0 };
	adminPurchasePlanList: AdminPurchasePlan[] = [];


	invalidUrl = '';
	colorDisplay: string = "#393636";
	colorCode: string = "#393636";
	selectedOption: string = 'default';
	isCustomFieldDisabled: boolean = true;
	languages: Language[] = [];
	selectedLanguageId: any;
	isPreviewVisible: boolean = true;
	invalidUser = '';
	userDetails = new UserDetails();


	blueFilterLabel: string = '';
	contrastModeLabel: string = '';
	removeImagesLabel: string = '';
	fontSizeLabel: string = '';
	nightModeLabel: string = '';
	textSpacingLabel: string = '';
	lineHeightLabel: string = '';
	removeAudioLabel: string = '';
	highlightLinksLabel: string = '';
	highlightHeadersLabel: string = '';
	stopAnimationsLabel: string = '';
	zoomLabel: string = '';
	changeCursorSizeLabel: string = '';
	accessibleFontLabel: string = '';
	readAloudLabel: string = '';
	resetLabel: string = '';
	saveLabel: string = '';
	scriptContent: string = '';
	modalElement: any;
	myModal: any;
	itemsPerPage: number = 10;
	currentPage: number = 1;
	isEdit = false;
	invalidEndDate: string = '';

	constructor(private _httpService: HttpClient, private _dataService: DataService, private _toastService: ToastServiceService, private _adminService: AdminService) { }

	ngOnInit() {
		this.fetchPluginDetails();
		this.getLanguageList();
		this.getUserDetails();
		this.modalElement = document.getElementById('myModal');
		this.myModal = new Modal(this.modalElement);
		this.setPurchaseScript();
	}

	ngOnDestroy(): void {
		this.$subscription.unsubscribe();
	}

	setPurchaseScript() {
		this.scriptContent = `<link rel="stylesheet" href="${environment.inclusionScript}/plugin/toolbar.css">
		<script src="${environment.inclusionScript}/plugin/YourInclusion.js" defer></script>`
	}

	fetchPluginDetails() {
		this.$subscription.add(this._adminService.getPluginDetails().subscribe({
			next: (response: any) => {
				this.adminPurchasePlanList = response.data;
			},
			error: () => {
				this._toastService.showToast("authorizationError.languageError", "error");
			}
		})
		)
	}

	getUserDetails() {
		this.userDetails = JSON.parse(localStorage.getItem('userProfile') || '{}');
	}

	validateUrl(url: string): boolean {
		const urlPattern = /^(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/;
		return urlPattern.test(url);
	}

	onChange(): void {
		if (this.selectedOption === 'default') {
			this.adminPurchasePlan.colorCode = '#393636';
			this.adminPurchasePlan.colorCode = '#393636';
		}
		this.isCustomFieldDisabled = this.selectedOption !== 'custom';
	}

	openColorPicker(): void {
		document.getElementById('color-input')?.click();
	}

	openColorPickerFromHex(): void {
		document.getElementById('color-input')?.click();
	}

	updateColor(event: Event): void {
		const selectedColor = (event.target as HTMLInputElement).value;
		this.adminPurchasePlan.colorCode = selectedColor;
		this.adminPurchasePlan.colorCode = selectedColor;
	}

	changeLanguage(): void {
		this.$subscription.add(
			this._httpService.get(`assets/Languages/${this.adminPurchasePlan.languageIsoCode}.json`).subscribe((data: any) => {
				this.blueFilterLabel = data.BLUE_FILTER;
				this.contrastModeLabel = data.CONTRAST_MODES;
				this.removeImagesLabel = data.REMOVE_IMAGES;
				this.fontSizeLabel = data.FONT_SIZE;
				this.nightModeLabel = data.NIGHT_MODE;
				this.textSpacingLabel = data.TEXT_SPACING;
				this.lineHeightLabel = data.LINE_HEIGHT;
				this.removeAudioLabel = data.REMOVE_AUDIO;
				this.highlightLinksLabel = data.HIGHLIGHT_LINKS;
				this.highlightHeadersLabel = data.HIGHLIGHT_HEADERS;
				this.stopAnimationsLabel = data.STOP_ANIMATIONS;
				this.zoomLabel = data.ZOOM_TOGGLE;
				this.changeCursorSizeLabel = data.CURSOR_SIZE;
				this.accessibleFontLabel = data.ACCESSIBLE_FONT;
				this.readAloudLabel = data.READ_ALOUD;
				this.resetLabel = data.RESET;
				this.saveLabel = data.SAVE_SETTINGS;
			})
		);
	}

	getLanguageList(): void {
		this.$subscription.add(
			this._dataService.getUserLanguage().subscribe({
				next: (response) => {
					if (response?.success && Array.isArray(response.data)) {
						this.languages = response.data;
						if (this.languages.length > 0) {
							this.adminPurchasePlan.languageIsoCode = this.languages[0].iSoCode;
							this.changeLanguage();
						}
					} else {
						this._toastService.showToast(response?.message || "authorizationError.languageError", "error");
					}
				},
				error: () => {
					this._toastService.showToast("authorizationError.languageError", "error");
				}
			})
		);
	}

	saveDetails() {
		this.adminPurchasePlan.userId = this.userDetails.id;
		this.$subscription.add(
			this._adminService.adminPlanPurchase(this.adminPurchasePlan).subscribe({
				next: (response) => {
					if (response?.success) {
						this.myModal.show();
						this.adminPurchasePlanList.push(response.data);
						this.adminPurchasePlan = { websiteUrl: '', endDate: new Date().toISOString().split('T')[0], PaymentPeriodId: 0, languageIsoCode: 'en-US', colorCode: '#393636', userId: 0, id: 0 };
					} else {
						this._toastService.showToast(response?.message, "error");
					}
				},
				error: (error) => {
					this._toastService.showToast('Something went wrong!.', 'error');
				}
			})
		);
	}
	onWebsiteUrlBlur(): void {
		if (!this.validateUrl(this.adminPurchasePlan.websiteUrl.trim())) {
			this.invalidUrl = 'Please enter a valid website URL (e.g., https://google.com).';
		} else {
			this.invalidUrl = '';
		}
	}

	togglePreview(): void {
		this.isPreviewVisible = !this.isPreviewVisible;
	}

	closePreview(): void {
		this.isPreviewVisible = false;
	}

	copyContent(): void {
		navigator.clipboard.writeText(this.scriptContent).then(() => {
			this._toastService.showToast('Script copied to clipboard!', 'success');
		}).catch(err => {
			this._toastService.showToast('Failed to copy script!', 'error');
		});
	}

	editPluginPurchase(purchasePlan: AdminPurchasePlan) {
		this.adminPurchasePlan = { ...purchasePlan };
		this.adminPurchasePlan.endDate = this.adminPurchasePlan.endDate.split("T")[0];
		if (this.adminPurchasePlan.colorCode === "#393636") {
			this.selectedOption = "default";
		  } else {
			this.selectedOption = "custom";
			this.isCustomFieldDisabled = false;
		  }
		this.isEdit = true;
	}

	updatePluginDetails() {
		this.$subscription.add(this._adminService.editAdminPluginPurchase(this.adminPurchasePlan).subscribe({
			next: (value) => {
				if (value.success) {
					let pluginDetail = this.adminPurchasePlanList.find(plugin => plugin?.id === this.adminPurchasePlan.id);
					if (pluginDetail) {
						Object.assign(pluginDetail, this.adminPurchasePlan);
					}
					this._toastService.showToast('Updated Successfully', 'success');
					this.clearDetails();				
				}
			},
			error: (error) => {
				this._toastService.showToast('Something went wrong, Please try again', 'error');
			}
		}));
	}

	deletePlugin(pluginId: number): void {
		this.$subscription.add(this._adminService.deletePlugin(pluginId).subscribe({
			next: (value: boolean) => {
				if (value) {
					const index = this.adminPurchasePlanList.findIndex(plugin => plugin?.id === pluginId);
					if (index !== -1) {
						this.adminPurchasePlanList.splice(index, 1);
					}
					this._toastService.showToast('Deleted Successfully', 'success');
					this.clearDetails();
				}
			},
			error: (error) => {
				this._toastService.showToast('Something went wrong, Please try again', 'error');
			}
		}));
	}

	formatDate(date: Date): string {
		return date.toISOString().split('T')[0];
	}

	clearDetails(): void {
		this.adminPurchasePlan = { websiteUrl: '', endDate: new Date().toISOString().split('T')[0], PaymentPeriodId: 0, languageIsoCode: 'en-US', colorCode: '#393636', userId: 0, id: 0 };
		this.isEdit = false;
		this.selectedOption = "default";
	}

	//Pagination code

	// Returns the coupons for the current page.
	get paginatedAdminPluginDetails(): AdminPurchasePlan[] {
		const START = (this.currentPage - 1) * this.itemsPerPage;
		return this.adminPurchasePlanList.slice(START, START + this.itemsPerPage);
		
	}

	// Computes the total number of pages.
	get totalPages(): number {
		return Math.ceil(this.adminPurchasePlanList.length / this.itemsPerPage) || 1;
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
