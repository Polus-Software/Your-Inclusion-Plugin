import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ToastServiceService } from '../services/toast-service.service';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DataService } from '../services/data.service.service';

interface ContactDetails {
  email: string;
  message: string;
}

@Component({
  selector: 'app-contact-page',
  imports: [TranslateModule, FormsModule, CommonModule],
  templateUrl: './contact-page.component.html',
  styleUrl: './contact-page.component.scss'
})
export class ContactPageComponent implements OnDestroy {

  email: string = "";
  message: string = "";

  $subscriptions: Subscription = new Subscription();

  constructor(
    private _toastService: ToastServiceService,
    private _dataService: DataService
  ) { }


  onSubmit(): void {

    const contactDetails: ContactDetails = {
      email: this.email,
      message: this.message
    };

    this.$subscriptions.add(
      this._dataService.needAssistance(contactDetails).subscribe({
        next: (response: any) => {
          if (response?.success) {
            this._toastService.showToast("contact_page.needAssistance_Success", 'success');
            this.email = "";
            this.message = "";
          } else {
            this._toastService.showToast(response?.message || "contact_page.needAssistance_Error", 'error');
          }
        },
        error: (error: any) => {
          this._toastService.showToast("contact_page.needAssistance_Error", 'error');
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.$subscriptions.unsubscribe();
  }
}