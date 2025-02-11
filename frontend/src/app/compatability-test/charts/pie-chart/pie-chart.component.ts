import { Component, OnInit } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';

@Component({
  selector: 'app-pie-chart',
  imports: [NgApexchartsModule],
  templateUrl: './pie-chart.component.html',
  styleUrl: './pie-chart.component.scss'
})

export class PieChartComponent implements OnInit {
  chartOptions: any;
  percentage!: number;

  ngOnInit() {
    this.percentage = 80;
    this.chartOptions = {
      series: [this.percentage, 100 - this.percentage],
      chart: {
        type: "donut",
        width: 300,
      },
      labels: ["Audit Score Passed", "Audit Score Remaining"],

      colors: ['#F8EB66', '#F6F6F6'],
      legend: { show: false },
      dataLabels: { enabled: false },
      tooltip: { enabled: false },
      responsive: [{
        breakpoint: 480,
        options: {
          chart: { width: 200 }
        }
      }]
    };
  }
}