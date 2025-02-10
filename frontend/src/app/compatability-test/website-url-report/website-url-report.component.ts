import { Component } from '@angular/core';
import { CompliantCheckCardComponent } from "../compliant-check-card/compliant-check-card.component";
import { ProgressBarComponent } from "../charts/progress-bar/progress-bar.component";
import { PieChartComponent } from "../charts/pie-chart/pie-chart.component";
import { CompliantTabComponent } from "../compliant-tab/compliant-tab.component";

@Component({
  selector: 'app-website-url-report',
  imports: [CompliantCheckCardComponent, ProgressBarComponent, PieChartComponent, CompliantTabComponent],
  templateUrl: './website-url-report.component.html',
  styleUrl: './website-url-report.component.scss'
})
export class WebsiteURLReportComponent {

  issueList = [
    { label: 'Task 1', value: 45, iconClass: 'fa-solid fa-circle-exclamation' },
    { label: 'Task 1', value: 45, iconClass: 'fa-solid fa-circle-exclamation' },
    { label: 'Task 1', value: 45, iconClass: 'fa-solid fa-circle-exclamation' },
    { label: 'Task 1', value: 45, iconClass: 'fa-solid fa-circle-exclamation' }
  ]
}
