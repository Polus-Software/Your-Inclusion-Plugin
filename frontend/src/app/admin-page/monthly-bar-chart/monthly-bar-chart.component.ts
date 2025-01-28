import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { NgApexchartsModule, ChartComponent, ApexOptions } from 'ng-apexcharts';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-monthly-bar-chart',
  imports: [NgApexchartsModule],
  templateUrl: './monthly-bar-chart.component.html',
  styleUrl: './monthly-bar-chart.component.scss'
})
export class MonthlyBarChartComponent implements OnInit {
  private authServices = inject(AuthService);
  @ViewChild('chart', { static: false }) chart!: ChartComponent;
  chartOptions: Partial<ApexOptions> = {};
  pluginsSoldData: number[] = []; // To store the plugins sold data

  ngOnInit() {
    this.getPluginsPerMonth();
    // Select the 'Month' tab by default
    this.toggleActive('month');  // This will automatically set the default data for the month

    // Optionally set the chartOptions here too if needed
    this.chartOptions = {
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
        {
          name: 'Income',
          data: [76, 85, 101, 98, 87, 105, 91, 114, 94, 86, 115, 35] // default data for the month
        },
        {
          name: 'Plugins Sold',
          data: this.pluginsSoldData // Plugins Sold data will be updated after the API call
        }
      ],
      stroke: {
        curve: 'smooth',
        width: 2
      },
      xaxis: {
        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], // default categories for the month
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

  // API call to get plugins sold data for the current year
  getPluginsPerMonth() {
    const currentYear = new Date().getFullYear();
    this.authServices.getPluginsPerMonth(currentYear).subscribe((response) => {
      if (response?.success) {
        // Process the data to map it to months
        this.pluginsSoldData = this.formatData(response.data);
        // Once data is received, update the chart
        this.updateChartData('month');
      } else {
        console.error('Error fetching plugins data:', response.message);
      }
    });
  }

  // Helper function to format the API response
  formatData(apiData: any[]): number[] {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedData = months.map(month => {
      const monthData = apiData.find(item => item.month === month);
      return monthData ? monthData.count : 0; // Return count or 0 if month is missing
    });
    return formattedData;
  }

  // Method to update the chart data (now only for month view)
  updateChartData(view: string) {
    if (view === 'month') {
      this.chartOptions.series = [
        {
          name: 'Income',
          data: [76, 85, 101, 98, 87, 105, 91, 114, 94, 86, 115, 35] // Example default data for Income
        },
        {
          name: 'Plugins Sold',
          data: this.pluginsSoldData // Plugins Sold data
        }
      ];

      const xaxis = { ...this.chartOptions.xaxis };
      xaxis.categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      xaxis.tickAmount = 11; // Fixed for month view
      this.chartOptions = { ...this.chartOptions, xaxis };

      // Add 'active' class to the clicked tab and remove from the other (Month is selected)
      document.querySelector('.chart-income.month')?.classList.add('active');
      document.querySelector('.chart-income.week')?.classList.remove('active');
    }
  }

  // public method to toggle between month view (week is removed)
  toggleActive(value: string) {
    this.updateChartData(value);
  }
}
