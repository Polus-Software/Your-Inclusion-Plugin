import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NgApexchartsModule, ChartComponent, ApexOptions } from 'ng-apexcharts';
import { AdminService } from '../admin.service';
import { Subscription } from 'rxjs';
import { MonthlyCount, MonthlyData, MonthlySumResponse } from '../admin.interface';

@Component({
  selector: 'app-monthly-bar-chart',
  imports: [NgApexchartsModule],
  templateUrl: './monthly-bar-chart.component.html',
  styleUrl: './monthly-bar-chart.component.scss'
})
export class MonthlyBarChartComponent implements OnInit, OnDestroy {
  $subscription = new Subscription();

  constructor(private _adminService: AdminService) { }

  @ViewChild('chart', { static: false }) chart!: ChartComponent;
  // Chart options for displaying the data
  chartOptions: Partial<ApexOptions> = {};
  // Data for plugins sold and total income
  pluginsSoldData: number[] = [];
  totalIncome: number[] = [];
  // Constant array for month names
  readonly months: string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  ngOnInit() {
    this.initializeChartData();
    this.toggleActive('month');
  }

  ngOnDestroy(): void {
    this.$subscription.unsubscribe();
  }

  /**
   * Initializes the chart data and settings.
   */
  private initializeChartData(): void {
    this.getPluginsPerMonth();
    this.getIncomePerMonth();
    this.chartOptions = this.createChartOptions();
  }

  /**
   * API call to get plugins sold data for the current year.
   */
  getPluginsPerMonth(): void {
    const CURRENT_YEAR = new Date().getFullYear();
    this.$subscription.add(this._adminService.getPluginsPerMonth(CURRENT_YEAR).subscribe((response: MonthlyData) => {
      if (response?.success) {
        this.pluginsSoldData = this.formatData(response.data, 'count');
        this.updateChartData('month');
      } else {
        console.error('Error fetching plugins data:', response.message);
      }
    }));
  }

  /**
   * API call to get income data for the current year.
   */
  getIncomePerMonth(): void {
    const CURRENT_YEAR = new Date().getFullYear();
    this.$subscription.add(this._adminService.getIncomePerMonth(CURRENT_YEAR).subscribe((response: MonthlySumResponse) => {
      if (response?.success) {
        this.totalIncome = this.formatData(response.data, 'sum');
        this.updateChartData('month');
      } else {
        console.error('Error fetching income data:', response.message);
      }
    }));
  }

  /**
   * Helper function to format the API response into monthly data.
   * @param apiData - API response data
   * @param property - The property to extract (e.g., 'count' or 'sum')
   * @returns Formatted data array
   */
  private formatData(apiData: any[], property: string): number[] {
    return this.months.map((month) => {
      const monthData = apiData.find((item) => item.month === month);
      return monthData ? monthData[property] : 0;
    });
  }

  /**
   * Creates the chart options.
   */
  private createChartOptions(): Partial<ApexOptions> {
    return {
      chart: {
        height: 450,
        type: 'area',
        toolbar: {
          show: false
        },
        background: 'transparent',
        zoom: {
          enabled: false
        }
      },
      dataLabels: {
        enabled: false
      },
      colors: ['#1677ff', '#0050b3'],
      series: [
        { name: 'Income', data: this.totalIncome },
        { name: 'Plugins Sold', data: this.pluginsSoldData }
      ],
      stroke: {
        curve: 'smooth',
        width: 2
      },
      xaxis: {
        categories: this.months,
        labels: {
          style: {
            colors: ['#8c8c8c']
          }
        },
        axisBorder: {
          show: true,
          color: '#f0f0f0'
        }
      },
      yaxis: {
        labels: {
          style: {
            colors: ['#8c8c8c']
          }
        }
      },
      grid: {
        strokeDashArray: 0,
        borderColor: '#f5f5f5'
      },
      theme: {
        mode: 'light'
      }
    };
  }

  /**
   * Updates the chart data based on the selected view.
   * @param view - The selected view ('month' or other options)
   */
  private updateChartData(view: string): void {
    if (view === 'month') {
      this.chartOptions.series = [
        { name: 'Income', data: this.totalIncome },
        { name: 'Plugins Sold', data: this.pluginsSoldData }
      ];

      const xaxis = { ...this.chartOptions.xaxis, categories: this.months, tickAmount: 11 };
      this.chartOptions = { ...this.chartOptions, xaxis };

      // Handle active tab state
      document.querySelector('.chart-income.month')?.classList.add('active');
      document.querySelector('.chart-income.week')?.classList.remove('active');
    }
  }

  /**
   * Public method to toggle between different views.
   * @param value - The view to switch to (e.g., 'month')
   */
  toggleActive(value: string): void {
    this.updateChartData(value);
  }
}
