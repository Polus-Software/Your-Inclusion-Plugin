import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigurationUIComponent } from './configuration-ui.component';

describe('ConfigurationUIComponent', () => {
  let component: ConfigurationUIComponent;
  let fixture: ComponentFixture<ConfigurationUIComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfigurationUIComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfigurationUIComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
