import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompliantTabComponent } from './compliant-tab.component';

describe('CompliantTabComponent', () => {
  let component: CompliantTabComponent;
  let fixture: ComponentFixture<CompliantTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompliantTabComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompliantTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
