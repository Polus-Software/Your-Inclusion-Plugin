import { Component, inject } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { SharedServicesService } from '../services/shared-services.service';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import * as bootstrap from 'bootstrap';
import { ToastServiceService } from '../services/toast-service.service';

@Component({
  selector: 'app-my-profile',
  imports: [HeaderComponent, FormsModule, CommonModule],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss'
})
export class MyProfileComponent {

  ngOnInit() {
    this.getUserProfile();
  }

  private sharedServices = inject(SharedServicesService);
  private authServices = inject(AuthService);
  private toastService = inject(ToastServiceService);


  user: any = {
    email: "",
    name: "",
  }
  newPassword: any = {
    email: "",
    oldPassword: "",
    newPassword: ""
  }
  showToast: boolean = false;

  getUserProfile() {
    this.sharedServices.userProfile$.subscribe((profile: any) => {
      this.user = profile || '';
    });
  }

  resetPassword(): void {
    this.authServices.resetPassword(this.newPassword).subscribe(
      (response) => {
        this.closeModal();
        this.toastService.showToast('Password changed successfully', 'success');


      },
      (error) => {
        this.closeModal();
        this.showToast = true;
        this.toastService.showToast('Password Change unsuccessful', 'error');

      }
    );
  }


  closeModal(): void {
    const myModalElement = document.getElementById('exampleModal');
    if (myModalElement) {
      const modal = bootstrap.Modal.getInstance(myModalElement) || new bootstrap.Modal(myModalElement);
      modal.hide();
      const backdrop = document.querySelector('.modal-backdrop');
      if (backdrop) {
        backdrop.remove();
      }
    }
  }
}
