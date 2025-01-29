import { Component, inject, OnInit } from '@angular/core';
import { CardComponent } from "../card/card.component";
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthlyBarChartComponent } from "../monthly-bar-chart/monthly-bar-chart.component";
import { AuthService } from '../../services/auth.service';
import { TransactionListComponent } from "../transaction-list/transaction-list.component";
import { PluginDetailsComponent } from "../plugin-details/plugin-details.component";
import { AdminHeaderComponent } from "../admin-header/admin-header.component";


interface AnalyticData {
  title: string;
  amount: string | number;
  color: string;
  number: string | number;
}

const DEFAULT_ANALYTIC_ECOMMERCE: AnalyticData[] = [
  {
    title: 'Total Users',
    amount: '',
    color: 'text-primary',
    number: ''
  },
  {
    title: 'Total Plugin',
    amount: '',
    color: 'text-info',
    number: ''
  },
  {
    title: 'Total Sales',
    amount: '',
    color: 'text-success',
    number: ''
  },
  {
    title: 'Total Successful Payments',
    amount: '',
    color: 'text-success',
    number: ''
  }
];

@Component({
  selector: 'app-admin-dashboard',
  imports: [
    CardComponent,
    CommonModule,
    FormsModule,
    MonthlyBarChartComponent,
    TransactionListComponent,
    PluginDetailsComponent,
    AdminHeaderComponent
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
  providers: [DatePipe]
})
export class AdminDashboardComponent implements OnInit {

  private authServices = inject(AuthService);

  AnalyticEcommerce: AnalyticData[] = [...DEFAULT_ANALYTIC_ECOMMERCE];

  ngOnInit(): void {
    this.getCount();
  }

  getCount() {
    const currentYear = new Date().getFullYear();
    this.authServices.getAdminCounts(currentYear).subscribe({
      next: (response) => {
        console.log(response);
        if (response?.success) {
          this.AnalyticEcommerce = [
            {
              title: 'Total Users',
              amount: response?.data.endUserCount || '',
              color: 'text-primary',
              number: response?.data.endUserCountPerYear || ''
            },
            {
              title: 'Total Plugin',
              amount: response?.data.pluginDetailsCount || '',
              color: 'text-info',
              number: response?.data.pluginDetailsCountPerYear || ''
            },
            {
              title: 'Total Sales',
              amount: '€ ' + (response?.data.totalAmountReceived || ''),
              color: 'text-success',
              number: '€ ' + (response?.data.totalAmountReceivedPerYear || '1000')
            },
            {
              title: 'Total Successful Payments',
              amount: (response?.data.paymentDetailsCount || ''),
              color: 'text-success',
              number: (response?.data.paymentDetailsCountPerYear || '')
            }
          ];
        }
      },
      error: () => {
        console.error("Error fetching analytics data. Using default values.");
      }
    });
  }


}
