import { Component, OnDestroy, OnInit } from '@angular/core';
import { CardComponent } from "../card/card.component";
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthlyBarChartComponent } from "../monthly-bar-chart/monthly-bar-chart.component";
import { TransactionListComponent } from "../transaction-list/transaction-list.component";
import { PluginDetailsComponent } from "../plugin-details/plugin-details.component";
import { AdminHeaderComponent } from "../admin-header/admin-header.component";
import { DecimalPipe, registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { AnalyticData, DashboardStats } from '../admin.interface';
import { AdminService } from '../admin.service';
import { Subscription } from 'rxjs';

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
    AdminHeaderComponent,
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
  providers: [DecimalPipe, DatePipe]
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  $subscription = new Subscription();
  AnalyticECommerce: AnalyticData[] = [...DEFAULT_ANALYTIC_ECOMMERCE];

  constructor(private __adminService: AdminService, private _decimalPipe: DecimalPipe) {
    registerLocaleData(localeDe);
  }

  ngOnInit(): void {
    this.getCount();
  }

  ngOnDestroy(): void {
    this.$subscription.unsubscribe();
  }

  private getCount(): void {
    const CURRENT_YEAR = new Date().getFullYear();
    this.$subscription.add(this.__adminService.getAdminCounts(CURRENT_YEAR).subscribe({
      next: (response: DashboardStats) => {
        if (response?.success) {
          this.AnalyticECommerce = [
            {
              title: 'Total Users',
              amount: response?.data?.endUserCount || '',
              color: 'text-primary',
              number: response?.data?.endUserCountPerYear || ''
            },
            {
              title: 'Total Plugin',
              amount: response?.data?.pluginDetailsCount || '',
              color: 'text-info',
              number: response?.data?.pluginDetailsCountPerYear || ''
            },
            {
              title: 'Total Sales',
              amount: '€ ' + (this._decimalPipe.transform(response?.data?.totalAmountReceived, '1.2-2', 'de') || ''),
              color: 'text-success',
              number: '€ ' + (this._decimalPipe.transform(response?.data?.totalAmountReceivedPerYear, '1.2-2', 'de') || '')
            },
            {
              title: 'Total Successful Payments',
              amount: (response?.data?.paymentDetailsCount || ''),
              color: 'text-success',
              number: (response?.data?.paymentDetailsCountPerYear || '')
            }
          ];
        }
      },
      error: () => {
        console.error("Error fetching analytics data. Using default values.");
      }
    }));
  }

}
