import { CommonModule } from '@angular/common';
import { Component, Input, } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';


@Component({
  selector: 'app-progress-bar',
  imports: [CommonModule, TranslateModule],
  templateUrl: './progress-bar.component.html',
  styleUrl: './progress-bar.component.scss'
})
export class ProgressBarComponent {
  @Input() progressBarData: { label: string, value: number, iconClass: string, totalFailedElement: number }[] = [];
}
