import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { SpinnerServicesService } from '../../services/spinner-services.service';
import { HttpContextToken } from '@angular/common/http';

export const SHOW_SPINNER = new HttpContextToken<boolean>(() => true);

@Component({
  selector: 'app-spinner',
  imports: [CommonModule],
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.scss'
})
export class SpinnerComponent {

  isLoading = false;
  private spinnerServices = inject(SpinnerServicesService);
  constructor() {
    this.spinnerServices.isLoading$.subscribe((loading) => {
      this.isLoading = loading;
    });
  }
}
