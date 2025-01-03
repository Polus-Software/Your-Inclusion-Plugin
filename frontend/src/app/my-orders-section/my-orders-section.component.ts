import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";

interface Order {
  purchaseId: string;
  websiteUrl: string;
  purchaseDate: string;
  expiryDate: string;
}

@Component({
  selector: 'app-my-orders-section',
  imports: [CommonModule, HeaderComponent],
  templateUrl: './my-orders-section.component.html',
  styleUrl: './my-orders-section.component.scss'
})
export class MyOrdersSectionComponent implements OnInit {
  orders: Order[] = [];
  paginatedOrders: Order[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number[] = [];

  ngOnInit() {
    this.fetchOrders();
  }

  fetchOrders() {
    // Dummy Data 
    this.orders = Array(20).fill(0).map((_, i) => ({
      purchaseId: `#0480895`,
      websiteUrl: 'www.demourl.com' + " Index Value: " +  i,
      purchaseDate: '22/10/2024',
      expiryDate: '21/10/2025'
    }));

    this.calculatePagination();
    this.updatePaginatedOrders();
  }

  calculatePagination() {
    const totalPages = Math.ceil(this.orders.length / this.itemsPerPage);
    this.totalPages = Array(totalPages).fill(0).map((_, i) => i + 1);
  }

  updatePaginatedOrders() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedOrders = this.orders.slice(start, start + this.itemsPerPage);
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.updatePaginatedOrders();
  }

  nextPage() {
    if (this.currentPage < this.totalPages.length) {
      this.currentPage++;
      this.updatePaginatedOrders();
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedOrders();
    }
  }
}
