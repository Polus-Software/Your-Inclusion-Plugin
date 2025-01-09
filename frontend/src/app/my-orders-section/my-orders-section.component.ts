import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from "../shared/header/header.component";
import { AuthService } from '../services/auth.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

interface Order {
  id: any;
  websiteUrl: any;
  createdOn: any;
  endDate: any;
}

@Component({
  selector: 'app-my-orders-section',
  imports: [CommonModule, HeaderComponent],
  templateUrl: './my-orders-section.component.html',
  styleUrls: ['./my-orders-section.component.scss'],
  providers: [DatePipe]
})
export class MyOrdersSectionComponent implements OnInit {

  private authService = inject(AuthService);
  private datePipe = inject(DatePipe);
  private router = inject(Router);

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
}
