import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScriptGenerationSectionComponent } from './script-generation-section.component';

describe('ScriptGenerationSectionComponent', () => {
  let component: ScriptGenerationSectionComponent;
  let fixture: ComponentFixture<ScriptGenerationSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScriptGenerationSectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ScriptGenerationSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
