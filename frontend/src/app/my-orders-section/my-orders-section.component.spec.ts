import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyOrdersSectionComponent } from './my-orders-section.component';

describe('MyOrdersSectionComponent', () => {
  let component: MyOrdersSectionComponent;
  let fixture: ComponentFixture<MyOrdersSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyOrdersSectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyOrdersSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
