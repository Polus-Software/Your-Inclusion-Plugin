import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentInitializedComponent } from './payment-initialized.component';

describe('PaymentInitializedComponent', () => {
  let component: PaymentInitializedComponent;
  let fixture: ComponentFixture<PaymentInitializedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentInitializedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentInitializedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
