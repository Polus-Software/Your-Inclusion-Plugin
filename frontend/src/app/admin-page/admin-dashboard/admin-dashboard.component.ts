import { Component, inject, OnInit } from '@angular/core';
import { CardComponent } from "../card/card.component";
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
// import { IncomeOverviewChartComponent } from "../income-overview-chart/income-overview-chart.component";
import { MonthlyBarChartComponent } from "../monthly-bar-chart/monthly-bar-chart.component";
import { AuthService } from '../../services/auth.service';
import { TransactionListComponent } from "../transaction-list/transaction-list.component";
import { PluginDetailsComponent } from "../plugin-details/plugin-details.component";
import { HeaderComponent } from "../../shared/header/header.component";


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
    number: '10'
  },
  {
    title: 'Total Plugin',
    amount: '',
    color: 'text-info',
    number: '5'
  },
  {
    title: 'Total Sales',
    amount: '',
    color: 'text-success',
    number: '€ 1000'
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
    HeaderComponent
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
    this.authServices.getAdminCounts().subscribe({
      next: (response) => {
        if (response?.success) {
          this.AnalyticEcommerce = [
            {
              title: 'Total Users',
              amount: response?.data.endUserCount || '',
              color: 'text-primary',
              number: response?.data.endUserCount || '10'
            },
            {
              title: 'Total Plugin',
              amount: response?.data.pluginDetailsCount || '',
              color: 'text-warning',
              number: response?.data.pluginDetailsCount || '5'
            },
            {
              title: 'Total Sales',
              amount: '€ ' + (response?.data.totalAmountReceived || ''),
              color: 'text-warning',
              number: '€ ' + (response?.data.totalAmountReceived || '1000')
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
