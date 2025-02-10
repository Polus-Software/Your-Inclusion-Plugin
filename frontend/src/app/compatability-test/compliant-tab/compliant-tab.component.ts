import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-compliant-tab',
  imports: [CommonModule],
  templateUrl: './compliant-tab.component.html',
  styleUrl: './compliant-tab.component.scss'
})
export class CompliantTabComponent {
  selectedTab: number = 1;

  selectTab(tabIndex: number) {
    this.selectedTab = tabIndex;
  }
}
