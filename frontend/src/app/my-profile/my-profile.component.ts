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
    this.authServices.resetPassword(this.newPassword).subscribe({
      next: (response) => {
        if (response?.success) {
          this.closeModal();
          this.toastService.showToast('toastMessages.myProfile.success', 'success');
        } else {
          this.toastService.showToast(response?.message || 'toastMessages.myProfile.error', 'error');
        }
        this.closeModal();
      },
      error: () => {
        this.toastService.showToast('toastMessages.myProfile.error', 'error');
        this.closeModal();
      }
    });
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
