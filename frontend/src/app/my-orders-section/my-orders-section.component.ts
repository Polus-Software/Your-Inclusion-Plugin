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

interface Order {
  id: any;
  websiteUrl: any;
  createdOn: any;
  endDate: any;
}

export interface Invoice {
  purchaseID: number;
  invoiceNumber: string;
  websiteURL: string;
  createdOn: any;
  endDate: any;
  amount: number;
  userFullName: string;
  userEmailID: string;
}

@Component({
  selector: 'app-my-orders-section',
  imports: [CommonModule, HeaderComponent, InvoiceGeneratorComponent],
  templateUrl: './my-orders-section.component.html',
  styleUrls: ['./my-orders-section.component.scss'],
  providers: [DatePipe]
})
export class MyOrdersSectionComponent implements OnInit {

  currentInvoice: Invoice = {
    purchaseID: 0,
    invoiceNumber: '',
    websiteURL: '',
    createdOn: new Date(),
    endDate: new Date(),
    amount: 1000,
    userFullName: '',
    userEmailID: ''
  };


  @ViewChild(InvoiceGeneratorComponent) invoiceGenerator!: InvoiceGeneratorComponent;

  private authService = inject(AuthService);
  private datePipe = inject(DatePipe);
  private router = inject(Router);
  private spinnerServices = inject(SpinnerServicesService);


  orders: Order[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 0;


  ngOnInit() {
    this.fetchOrders();
  }

  fetchOrders() {
    this.authService.getPluginDetails().subscribe((response: any) => {
      this.orders = response.map((order: Order) => {
        return {
          ...order,
          createdOn: this.datePipe.transform(order.createdOn, 'dd/MM/yyyy'),
          endDate: this.datePipe.transform(order.endDate, 'dd/MM/yyyy')
        };
      });

      this.totalPages = Math.ceil(this.orders.length / this.itemsPerPage);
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
    this.router.navigate(['/configuration-ui'], { queryParams: { isEditMode: true, purchaseID: orderID } });
  }

  copyScript() {
    this.router.navigateByUrl('/generate-script');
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
      this.authService.getPluginConfigurations(purchaseID).subscribe(
        (response) => {
          this.currentInvoice = {
            purchaseID: response ? response.paymentPeriodId : '',
            invoiceNumber: 'INV12345',
            websiteURL: response ? response.websiteUrl : '',
            createdOn: this.datePipe.transform(response ? response.createdOn : '', 'dd/MM/yyyy'),
            endDate: this.datePipe.transform(response ? response.endDate : '', 'dd/MM/yyyy'),
            amount: 1000,
            userFullName: userProfile ? JSON.parse(userProfile).name : '',
            userEmailID: userProfile ? JSON.parse(userProfile).email : ''
          };
          resolve();
        },
        (error) => {
          console.error(error);
          reject(error);
        }
      );
    });
  }
}
