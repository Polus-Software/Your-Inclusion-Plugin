import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WebsiteURLReportComponent } from './website-url-report.component';

describe('WebsiteURLReportComponent', () => {
  let component: WebsiteURLReportComponent;
  let fixture: ComponentFixture<WebsiteURLReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WebsiteURLReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WebsiteURLReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
