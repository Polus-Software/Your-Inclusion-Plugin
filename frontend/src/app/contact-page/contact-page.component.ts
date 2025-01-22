import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../services/auth.service';
import { SpinnerServicesService } from '../services/spinner-services.service';
import { ToastServiceService } from '../services/toast-service.service';

@Component({
  selector: 'app-contact-page',
  imports: [TranslateModule, FormsModule],
  templateUrl: './contact-page.component.html',
  styleUrl: './contact-page.component.scss'
})
export class ContactPageComponent {

  private translate = inject(TranslateService);
  private authService = inject(AuthService);
  private spinner = inject(SpinnerServicesService);
  private toastService = inject(ToastServiceService);

  email: string = "";
  message: string = "";

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);
  }

  onSubmit() {
    this.spinner.showLoading();
    const contactDetails: any = {
      email: this.email,
      message: this.message
    };
    this.authService.needAssistance(contactDetails).subscribe({
      next: (response: any) => {
        if (response?.success) {
          this.spinner.hideLoading();
          this.toastService.showToast("contact_page.needAssistance_Success", 'success');
          this.message = "";
          this.email = "";
        } else {
          this.spinner.hideLoading();
          this.toastService.showToast(response?.message || "contact_page.needAssistance_Error", 'error')
        }
      },
      error: (error: any) => {
        this.spinner.hideLoading();
        this.toastService.showToast("contact_page.needAssistance_Error", 'error');
      }
    });
  }
}
