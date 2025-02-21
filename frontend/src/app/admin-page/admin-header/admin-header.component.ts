import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { ToastServiceService } from '../../services/toast-service.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-header',
  imports: [FormsModule],
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.scss']
})
export class AdminHeaderComponent {
 
  constructor(){
    const currentUrl = this.router.url;
    console.log(currentUrl);
    
  }
  newPassword: any = {
    email: "",
    oldPassword: "",
    newPassword: ""
  };

  private authServices = inject(AuthService);
  private toastService = inject(ToastServiceService);
  private router = inject(Router);

  onLogout() {
    this.authServices.logout();
  }

  resetPassword(): void {
    this.authServices.resetPassword(this.newPassword).subscribe({
      next: (response) => {
        if (response?.success) {
          this.toastService.showToast('toastMessages.myProfile.success', 'success');
        } else {
          this.toastService.showToast(response?.message || 'dsfsdfs', 'error');
        }
        this.closeModal();
      },
      error: () => {
        this.toastService.showToast('Something went wrong, Please try again', 'error');
        this.closeModal();
      }
    });
  }

  closeModal(): void {
    // Find the button with data-bs-dismiss="modal"
    const closeButton = document.querySelector('[data-bs-dismiss="modal"]') as HTMLElement;
    if (closeButton) {
      closeButton.click();
    }
  }

  navigateToCoupon(){
    this.router.navigateByUrl("admin/dashboard/discount-coupon");
  }
}
