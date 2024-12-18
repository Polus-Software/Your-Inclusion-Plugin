import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ScriptGenerationSectionComponent } from "./script-generation-section/script-generation-section.component";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ScriptGenerationSectionComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})

export class AppComponent {
  title = 'your-inclusion-web';
}
