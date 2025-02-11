import { Component } from '@angular/core';
import { CompliantCheckCardComponent } from "../compliant-check-card/compliant-check-card.component";
import { ProgressBarComponent } from "../charts/progress-bar/progress-bar.component";
import { PieChartComponent } from "../charts/pie-chart/pie-chart.component";
import { CompliantTabComponent } from "../compliant-tab/compliant-tab.component";
import { HeaderComponent } from "../../shared/header/header.component";

@Component({
  selector: 'app-website-url-report',
  imports: [CompliantCheckCardComponent, ProgressBarComponent, PieChartComponent, CompliantTabComponent, HeaderComponent],
  templateUrl: './website-url-report.component.html',
  styleUrl: './website-url-report.component.scss'
})
export class WebsiteURLReportComponent {

  issueList = [
    { label: 'Critical Issues', value: 10, iconClass: 'fa-solid fa-circle-info' },
    { label: 'Passed Audits', value: 26, iconClass: 'fa-solid fa-check' },
    { label: 'Required Manual Audits', value: 16, iconClass: 'fa-solid fa-circle-exclamation' },
    { label: 'Not Applicable', value: 80, iconClass: 'fa-regular fa-flag' }
  ]
}
