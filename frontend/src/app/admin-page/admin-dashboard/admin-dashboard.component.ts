import { Component, inject } from '@angular/core';
import { CardComponent } from "../card/card.component";
import { IconService } from '@ant-design/icons-angular';
import { FallOutline, GiftOutline, MessageOutline, RiseOutline, SettingOutline } from '@ant-design/icons-angular/icons';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncomeOverviewChartComponent } from "../income-overview-chart/income-overview-chart.component";
import { MonthlyBarChartComponent } from "../monthly-bar-chart/monthly-bar-chart.component";

interface Payment {
  id: string;
  website: string;
  purchaseDate: string;
  status: string;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [CardComponent, CommonModule, FormsModule, IncomeOverviewChartComponent, MonthlyBarChartComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent {
  AnalyticEcommerce = [
    {
      title: 'Total Users',
      amount: '78,250',
      color: 'text-primary',
      number: '8,900'
    },
    {
      title: 'Total Order',
      amount: '18,800',
      color: 'text-warning',
      number: '1,943'
    },
    {
      title: 'Total Sales',
      amount: '€ 35,078',
      color: 'text-warning',
      number: '$20,395'
    }
  ];

  //////////////////////////////////////////////////
  payments: Payment[] = [
    { id: '1', website: 'example.com', purchaseDate: '2023-01-15', status: 'Success' },
    { id: '2', website: 'test.com', purchaseDate: '2023-01-17', status: 'Failed' },
    { id: '3', website: 'demo.com', purchaseDate: '2023-01-19', status: 'Pending' },
    { id: '4', website: 'example.com', purchaseDate: '2023-01-20', status: 'Success' },
    { id: '5', website: 'sample.com', purchaseDate: '2023-01-25', status: 'Failed' },
  ];

  statuses = ['Success', 'Failed', 'Pending'];

  filters = {
    statuses: [] as string[],
    fromDate: '',
    toDate: '',
  };

  filteredPayments: Payment[] = [...this.payments];

  applyFilters() {
    this.filteredPayments = this.payments.filter((payment) => {
      const matchesStatus =
        this.filters.statuses.length === 0 ||
        this.filters.statuses.includes(payment.status);

      const matchesDate =
        (!this.filters.fromDate || new Date(payment.purchaseDate) >= new Date(this.filters.fromDate)) &&
        (!this.filters.toDate || new Date(payment.purchaseDate) <= new Date(this.filters.toDate));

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
}
