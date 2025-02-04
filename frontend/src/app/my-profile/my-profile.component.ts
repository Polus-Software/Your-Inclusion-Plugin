import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { SharedServicesService } from '../services/shared-services.service';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import * as bootstrap from 'bootstrap';
import { ToastServiceService } from '../services/toast-service.service';
import { LanguageService } from '../services/language-service.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-my-profile',
  imports: [HeaderComponent, FormsModule, CommonModule, TranslateModule],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss'
})
export class MyProfileComponent implements OnInit {

  currentLanguage: string = 'en-US';

  private sharedServices = inject(SharedServicesService);
  private authServices = inject(AuthService);
  private toastService = inject(ToastServiceService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);
  private sharedService = inject(SharedServicesService);

  ngOnInit() {
    this.getUserProfile();
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });
  }


  user: any = {
    email: "",
    name: "",
  }
  newPassword: any = {
    oldPassword: "",
    newPassword: ""
  }
  showToast: boolean = false;
  errorMessage: string = "";

  getUserProfile() {
    this.sharedServices.userProfile$.subscribe((profile: any) => {
      this.user = profile || '';
    });
  }

  resetPassword(): void {
    if (!this.newPassword.oldPassword || !this.newPassword) {
      this.errorMessage = 'UserProfile.passwordEmptyError';
      return;
    }
    this.authServices.resetPassword(this.newPassword).subscribe({
      next: (response) => {
        if (response?.success) {
          this.closeModal();
          this.toastService.showToast('toastMessages.myProfile.success', 'success');
        } else {
          this.closeModal();
          this.toastService.showToast(response?.message || 'toastMessages.myProfile.error', 'error');
        }
      },
      error: () => {
        this.closeModal();
        this.toastService.showToast('toastMessages.myProfile.error', 'error');
      }
    });
  }

  closeModal(): void {
    const closeButton = document.querySelector('[data-bs-dismiss="modal"]') as HTMLElement;
    if (closeButton) {
      closeButton.click();
    }
  }
}
