import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-compliant-tab-table',
  imports: [CommonModule, TranslateModule],
  templateUrl: './compliant-tab-table.component.html',
  styleUrl: './compliant-tab-table.component.scss'
})
export class CompliantTabTableComponent implements OnChanges {

  @Input() issues: any[] = [];
  @Input() mainHeaderTranslationKey: string = '';
  @Input() columnHeaders: any = {};

  expandedDisabilities: boolean[] = [];
  expandedWcagCriteria: boolean[] = [];
  expandedWcag: boolean[] = [];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['issues']) {
      // Reset expanded states when issues change
      this.expandedDisabilities = new Array(this.issues.length).fill(false);
      this.expandedWcagCriteria = new Array(this.issues.length).fill(false);
      this.expandedWcag = new Array(this.issues.length).fill(false);
    }
  }

  getItems(items: string): string[] {
    return items ? items.split(',').map(item => item.trim()) : [];
  }

  toggleDisability(index: number) {
    this.expandedDisabilities[index] = !this.expandedDisabilities[index];
  }

  toggleWcagCriteria(index: number) {
    this.expandedWcagCriteria[index] = !this.expandedWcagCriteria[index];
  }

  toggleWcag(index: number) {
    this.expandedWcag[index] = !this.expandedWcag[index];
  }
}
