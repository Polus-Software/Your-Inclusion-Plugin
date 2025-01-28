import { AfterViewInit, Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from "../shared/header/header.component";
import { AuthService } from '../services/auth.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { InvoiceGeneratorComponent } from '../invoice-generator/invoice-generator.component';
import * as bootstrap from 'bootstrap';
import { map } from 'rxjs';
import { SpinnerServicesService } from '../services/spinner-services.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { ToastServiceService } from '../services/toast-service.service';

interface Order {
  id: any;
  websiteUrl: any;
  createdOn: any;
  paymentStatus: any;
  endDate: any;
}

export interface Invoice {
  transationId: number;
  invoiceNumber: string;
  websiteURL: string;
  createdOn: any;
  endDate: any;
  amount: number;
  tax: number;
  totalAmount: number;
  userFullName: string;
  userEmailID: string;
}

@Component({
  selector: 'app-my-orders-section',
  imports: [CommonModule, HeaderComponent, InvoiceGeneratorComponent, TranslateModule],
  templateUrl: './my-orders-section.component.html',
  styleUrls: ['./my-orders-section.component.scss'],
  providers: [DatePipe]
})
export class MyOrdersSectionComponent implements OnInit {

  currentInvoice: Invoice = {
    transationId: 0,
    invoiceNumber: '',
    websiteURL: '',
    createdOn: new Date(),
    endDate: new Date(),
    amount: 0,
    tax: 0,
    totalAmount: 0,
    userFullName: '',
    userEmailID: ''
  };

  @ViewChild(InvoiceGeneratorComponent) invoiceGenerator!: InvoiceGeneratorComponent;

  private authService = inject(AuthService);
  private datePipe = inject(DatePipe);
  private router = inject(Router);
  private spinnerServices = inject(SpinnerServicesService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);
  private toast = inject(ToastServiceService);


  orders: Order[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 0;
  currentLanguage: string = 'en-US';

  ngOnInit() {
    this.fetchOrders();
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }

  fetchOrders() {
    this.spinnerServices.showLoading();
    this.authService.getPluginDetails().subscribe({
      next: (response: any) => {
        if (response?.success && Array.isArray(response?.data)) {
          this.spinnerServices.hideLoading();
          const paymentStatusMap: { [key: number]: string } = {
            0: "Pending",
            1: "Failed",
            2: "Success",
          };
          this.orders = response.data.map((order: Order) => ({
            ...order,
            paymentStatus: paymentStatusMap[order.paymentStatus] || "Unknown",
            createdOn: this.datePipe.transform(order.createdOn, 'dd/MM/yyyy'),
            endDate: this.datePipe.transform(order.endDate, 'dd/MM/yyyy'),
          }))
            .filter((order: Order) => order.paymentStatus === "Success");
          this.totalPages = Math.ceil(this.orders.length / this.itemsPerPage);
        } else {
          this.spinnerServices.hideLoading();
          this.toast.showToast(response?.message || "authorizationError.error", "error");
        }
      },
      error: (error) => {
        this.spinnerServices.hideLoading();
        this.authService.logout();
        this.toast.showToast("authorizationError.error", "error");
      },
    });
  }

  get displayedOrders(): Order[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.orders.slice(start, start + this.itemsPerPage);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  editOrder(orderID: number) {
    this.router.navigate([`/${this.currentLanguage}/configuration-ui`], { queryParams: { isEditMode: true, purchaseID: orderID } });

  }

  copyScript() {
    this.router.navigateByUrl('/generate-script');
    this.router.navigate([`/${this.currentLanguage}/generate-script`])

  }

  async generateInvoice(purchaseID: number) {
    this.spinnerServices.showLoading();
    await this.getInvoiceDetails(purchaseID);
    setTimeout(() => {
      this.downloadInvoice();
      this.spinnerServices.hideLoading();
    }, 3000);
  }

  downloadInvoice() {
    if (this.invoiceGenerator) {
      this.invoiceGenerator.downloadInvoice();
    } else {
      console.error('InvoiceGeneratorComponent is not initialized.');
    }

  }
  getInvoiceDetails(purchaseID: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const userProfile = localStorage.getItem("userProfile");
      this.authService.generateInvoice(purchaseID).subscribe(
        (response) => {
          console.log(response);
          if (response?.success) {
            this.currentInvoice = {
              transationId: response ? response.data.successfullPayment.transationId : '',
              invoiceNumber: response ? response.data.successfullPayment.invoiceNumber : '',
              websiteURL: response ? response.data.pluginDetail.data.websiteUrl : '',
              createdOn: this.datePipe.transform(response ? response.data.pluginDetail.data.createdOn : '', 'dd/MM/yyyy'),
              endDate: this.datePipe.transform(response ? response.data.pluginDetail.data.endDate : '', 'dd/MM/yyyy'),
              amount: response ? response.data.successfullPayment.amount : '',
              tax: response ? response.data.successfullPayment.tax : '',
              totalAmount: response ? response.data.successfullPayment.totalAmount : '',
              userFullName: userProfile ? JSON.parse(userProfile).name : '',
              userEmailID: userProfile ? JSON.parse(userProfile).email : ''
            };
            resolve();
          } else {
            this.spinnerServices.hideLoading();
            this.toast.showToast(response?.message, "error")
          }
        },
        (error) => {
          this.spinnerServices.hideLoading();
          reject(error);
        }
      );
    });
  }
}
