import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from "../shared/header/header.component";
import { AuthService } from '../services/auth.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { InvoiceGeneratorComponent } from '../invoice-generator/invoice-generator.component';
import { SpinnerServicesService } from '../services/spinner-services.service';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { ToastServiceService } from '../services/toast-service.service';
import { Subscription } from 'rxjs';
import { Invoice, Order, paymentStatusMap } from './my-orders.interface';
import { DataService } from '../services/data.service.service';

@Component({
  selector: 'app-my-orders-section',
  imports: [CommonModule, HeaderComponent, InvoiceGeneratorComponent, TranslateModule],
  templateUrl: './my-orders-section.component.html',
  styleUrls: ['./my-orders-section.component.scss'],
  providers: [DatePipe]
})

export class MyOrdersSectionComponent implements OnInit, OnDestroy {

  currentInvoice: Invoice = {
    transationId: 0,
    invoiceNumber: '',
    websiteURL: '',
    createdOn: "",
    endDate: "",
    amount: 0,
    tax: 0,
    totalAmount: 0,
    userFullName: '',
    userEmailID: '',
    discountAmount: 0
  };

  @ViewChild(InvoiceGeneratorComponent) invoiceGenerator!: InvoiceGeneratorComponent;

  constructor(
    private _authService: AuthService,
    private _datePipe: DatePipe,
    private _router: Router,
    private _languageService: LanguageService,
    private _toast: ToastServiceService,
    private _dataService: DataService,
    private _spinnerService: SpinnerServicesService
  ) { }

  orders: Order[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 0;
  currentLanguage: string = 'en-US';

  $subscriptions: Subscription = new Subscription();
  private invoiceTimeoutId: any;

  ngOnInit() {
    this.fetchOrders();
    this.selectComponentLanguage();
  }

  ngOnDestroy() {
    this.$subscriptions.unsubscribe();
    if (this.invoiceTimeoutId) {
      clearTimeout(this.invoiceTimeoutId);
    }
  }

  selectComponentLanguage(): void {
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  fetchOrders(): void {
    this.$subscriptions.add(
      this._dataService.getPluginDetails().subscribe({
        next: (response: any) => {
          if (response?.success && Array.isArray(response?.data)) {
            this.orders = response.data.map((order: Order) => ({
              ...order,
              paymentStatus: paymentStatusMap[order.paymentStatus] || "Unknown",
              createdOn: this._datePipe.transform(order.createdOn, 'dd/MM/yyyy') || '',
              endDate: this._datePipe.transform(order.endDate, 'dd/MM/yyyy') || '',
            }))
              .filter((order: Order) => order.paymentStatus === "Success");
            this.totalPages = Math.ceil(this.orders.length / this.itemsPerPage);
          } else {
            this._toast.showToast(response?.message || "authorizationError.error", "error");
          }
        },
        error: (error) => {
          this._authService.logout();
          this._toast.showToast("authorizationError.error", "error");
        },
      })
    );
  }

  get displayedOrders(): Order[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.orders.slice(start, start + this.itemsPerPage);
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

  editOrder(orderID: number): void {
    this._router.navigate([`/${this.currentLanguage}/configuration-ui`], { queryParams: { isEditMode: true, purchaseID: orderID } });
  }

  copyScript(): void {
    this._router.navigate([`/${this.currentLanguage}/generate-script`]);
  }

  async generateInvoice(purchaseID: number) {
    this._spinnerService.showLoading();
    await this.getInvoiceDetails(purchaseID)
    this.invoiceTimeoutId = setTimeout(() => {
      this.downloadInvoice();
      this._spinnerService.hideLoading();
    }, 3000);
  }

  downloadInvoice(): void {
    if (this.invoiceGenerator) {
      this.invoiceGenerator.downloadInvoice();
    } else {
      console.error('InvoiceGeneratorComponent is not initialized.');
    }
  }

  getInvoiceDetails(purchaseID: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const userProfile = localStorage.getItem("userProfile");
      this.$subscriptions.add(
        this._dataService.generateInvoice(purchaseID).subscribe(
          (response) => {
            if (response?.success) {
              this.currentInvoice = {
                transationId: response.data.successfullPayment.transationId,
                invoiceNumber: response.data.successfullPayment.invoiceNumber,
                websiteURL: response.data.pluginDetail.data.websiteUrl,
                createdOn: this._datePipe.transform(response.data.pluginDetail.data.createdOn, 'dd.MM.yy') || "",
                endDate: this._datePipe.transform(response.data.pluginDetail.data.endDate, 'dd.MM.yy') || "",
                amount: response.data.successfullPayment.amount,
                tax: response.data.successfullPayment.tax,
                totalAmount: response.data.successfullPayment.totalAmount,
                userFullName: userProfile ? JSON.parse(userProfile).name : '',
                userEmailID: userProfile ? JSON.parse(userProfile).email : '',
                discountAmount: response.data.successfullPayment.discountAmount
              };
              resolve();
            } else {
              this._toast.showToast(response?.message, "error");
            }
          },
          (error) => {
            reject(error);
          }
        )
      );
    });
  }
}
