import { Component, inject, OnInit } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { LanguageService } from '../../../services/language-service.service';
import { CompatabilityService } from '../../compatability.service';
import { CompatabilityReport } from '../../Compatability.model';

@Component({
  selector: 'app-pie-chart',
  imports: [NgApexchartsModule, TranslateModule],
  templateUrl: './pie-chart.component.html',
  styleUrl: './pie-chart.component.scss'
})

export class PieChartComponent implements OnInit {
  data: CompatabilityReport | null = null;

  chartOptions: any;
  percentage!: number;
  getPercentage!: number;
  currentLanguage = localStorage.getItem('language') || 'en-US';
  labels = ["Audit Score Passed", "Audit Score Remaining"];

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);
  private compatabilityService = inject(CompatabilityService);



  ngOnInit() {
    // Subscribe to compatibility service to get the WCAG Score
    this.compatabilityService.data$.subscribe((Response) => {
      this.getPercentage = Response?.['WCAG Score'] || 0;
      this.updateChart(); // Update the chart after getting data
    });

    // Set language preferences
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
      this.updateChartlabel(); // Update chart labels when language changes
      this.updateChart(); // Ensure chart updates when labels change
    });
  }

  updateChart() {
    this.percentage = this.getPercentage || 0; // Ensure valid percentage value
    this.chartOptions = {
      series: [this.percentage, 100 - this.percentage],
      chart: {
        type: "donut",
        width: 300,
      },
      labels: this.labels,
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

  updateChartlabel() {
    if (this.currentLanguage == "de-DE") {
      this.labels = ["Prüfungsergebnis bestanden", "Verbleibende Prüfpunktzahl"];
    } else {
      this.labels = ["Audit Score Passed", "Audit Score Remaining"];
    }
  }
}