import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WebsiteUrlComponent } from './website-url.component';

describe('WebsiteUrlComponent', () => {
  let component: WebsiteUrlComponent;
  let fixture: ComponentFixture<WebsiteUrlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WebsiteUrlComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WebsiteUrlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
