import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompliantCheckCardComponent } from './compliant-check-card.component';

describe('CompliantCheckCardComponent', () => {
  let component: CompliantCheckCardComponent;
  let fixture: ComponentFixture<CompliantCheckCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompliantCheckCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompliantCheckCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
