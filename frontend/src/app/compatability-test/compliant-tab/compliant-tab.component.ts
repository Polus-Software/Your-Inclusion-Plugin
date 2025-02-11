import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface CriticalIssue {
  id: number;
  issue: string;
  totalFailingElements: string;
  disabilitiesAffected: {
    disabilitiesList: string[];
    disablityExpanded: boolean
  };
  wcagCriteria: {
    wcagCriteriaList: string[];
    wcagCriteriaExpanded: boolean
  };
}

interface PassedAudit {
  id: number;
  issue: string;
  status: string;
}

interface ManualAudit {
  course: string;
  instructor: string;
  duration: string;
}

interface NotApplicable {
  course: string;
  instructor: string;
  duration: string;
}
@Component({
  selector: 'app-compliant-tab',
  imports: [CommonModule],
  templateUrl: './compliant-tab.component.html',
  styleUrl: './compliant-tab.component.scss'
})
export class CompliantTabComponent {
  selectedTab = 1;

  criticalIssues: CriticalIssue[] = [
    {
      id: 1,
      issue: 'Ensures the order of headings is semantically correct',
      totalFailingElements: '3 Elements',
      disabilitiesAffected: {
        disabilitiesList: ['Blind', 'Deafblind', 'Colorblind', 'Low Vision', 'Colorblind', 'Low Vision'],
        disablityExpanded: false
      },
      wcagCriteria: {
        wcagCriteriaList: ['Level A', 'Level A', 'Level A', 'Level A', 'Level A', 'Level A'],
        wcagCriteriaExpanded: false
      }
    },
    {
      id: 2,
      issue: 'Ensures the order of headings is semantically correct',
      totalFailingElements: '3 Elements',
      disabilitiesAffected: {
        disabilitiesList: ['Blind', 'Deafblind', 'Colorblind', 'Low Vision', 'Colorblind', 'Low Vision', 'Blind', 'Deafblind', 'Colorblind', 'Low Vision', 'Colorblind', 'Low Vision'],
        disablityExpanded: false
      },
      wcagCriteria: {
        wcagCriteriaList: ['Level A', 'Level A'],
        wcagCriteriaExpanded: false
      }
    },
  ];

  passedAudits: PassedAudit[] = [
    {
      id: 1,
      issue: 'No element has a `[tabindex]` value greater than 0',
      status: 'Passed Audit',
    },
  ];

  manualAudits: ManualAudit[] = [
    { course: 'Math', instructor: 'Mr. Smith', duration: '2 hours' },
    { course: 'Science', instructor: 'Mrs. Johnson', duration: '3 hours' },
  ];

  notApplicable: NotApplicable[] = [
    { course: 'Math', instructor: 'Mr. Smith', duration: '2 hours' },
    { course: 'Science', instructor: 'Mrs. Johnson', duration: '3 hours' },
  ];

  selectTab(tabNumber: number) {
    this.selectedTab = tabNumber;
  }

  toggleExpand(issue: CriticalIssue, itemToExpand: string) {
    if (itemToExpand === "disabilitiesAffected") {
      issue.disabilitiesAffected.disablityExpanded = !issue.disabilitiesAffected.disablityExpanded;

    } else if (itemToExpand === "wcagCriteria") {
      issue.wcagCriteria.wcagCriteriaExpanded = !issue.wcagCriteria.wcagCriteriaExpanded;

    }
  }
}
