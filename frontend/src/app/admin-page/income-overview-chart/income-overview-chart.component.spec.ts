import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IncomeOverviewChartComponent } from './income-overview-chart.component';

describe('IncomeOverviewChartComponent', () => {
  let component: IncomeOverviewChartComponent;
  let fixture: ComponentFixture<IncomeOverviewChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncomeOverviewChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IncomeOverviewChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
