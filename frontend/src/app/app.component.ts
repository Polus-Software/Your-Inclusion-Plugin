import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SpinnerComponent } from './shared/spinner/spinner.component';
import { ToastComponentComponent } from './shared/toast-component/toast-component.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastComponentComponent, SpinnerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})

export class AppComponent {
  title = 'your-inclusion-web';
}
