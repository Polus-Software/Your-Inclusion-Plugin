import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponentComponent } from "./toast-component/toast-component.component";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastComponentComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})

export class AppComponent {
  title = 'your-inclusion-web';
}
