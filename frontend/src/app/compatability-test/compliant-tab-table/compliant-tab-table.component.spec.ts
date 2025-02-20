import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompliantTabTableComponent } from './compliant-tab-table.component';

describe('CompliantTabTableComponent', () => {
  let component: CompliantTabTableComponent;
  let fixture: ComponentFixture<CompliantTabTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompliantTabTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompliantTabTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
