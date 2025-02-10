import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WebsiteURLCompatibleComponent } from './website-url-compatible.component';

describe('WebsiteURLCompatibleComponent', () => {
  let component: WebsiteURLCompatibleComponent;
  let fixture: ComponentFixture<WebsiteURLCompatibleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WebsiteURLCompatibleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WebsiteURLCompatibleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
