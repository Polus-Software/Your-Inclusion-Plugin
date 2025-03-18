import { Component, OnInit, OnDestroy } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { SharedServicesService } from '../services/shared-services.service';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastServiceService } from '../services/toast-service.service';
import { LanguageService } from '../services/language-service.service';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

interface UserProfile {
  email: string;
  name: string;
}

interface PasswordUpdate {
  oldPassword: string;
  newPassword: string;
}

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [HeaderComponent, FormsModule, CommonModule, TranslateModule],
  templateUrl: './my-profile.component.html',
  styleUrls: ['./my-profile.component.scss']
})

export class MyProfileComponent implements OnInit, OnDestroy {
  currentLanguage: string = 'en-US';
  user: UserProfile = {
    email: "",
    name: ""
  };

  createNewPassword: PasswordUpdate = {
    oldPassword: "",
    newPassword: ""
  };

  showToast: boolean = false;
  errorMessage: string = "";

  $subscriptions: Subscription = new Subscription();

  constructor(
    private _sharedServices: SharedServicesService,
    private _authServices: AuthService,
    private _toastService: ToastServiceService,
    private _languageService: LanguageService,
  ) { }

  ngOnInit(): void {
    this.getUserProfile();
    this.selectComponentLanguage();
  }

  ngOnDestroy(): void {
    this.$subscriptions.unsubscribe();
  }

  selectComponentLanguage():void {
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  getUserProfile(): void {
    this.$subscriptions.add(
      this._sharedServices.userProfile$.subscribe((profile: any) => {
        this.user = profile || { email: "", name: "" };
      })
    );
  }

  resetPassword(): void {
    if (!this.createNewPassword.oldPassword || !this.createNewPassword.newPassword) {
      this.errorMessage = 'UserProfile.passwordEmptyError';
      return;
    }
    this.$subscriptions.add(
      this._authServices.resetPassword(this.createNewPassword).subscribe({
        next: (response) => {
          this.closeModal();
          if (response?.success) {
            this._toastService.showToast('toastMessages.myProfile.success', 'success');
          } else {
            this._toastService.showToast(response?.message || 'toastMessages.myProfile.error', 'error');
          }
        },
        error: () => {
          this.closeModal();
          this._toastService.showToast('toastMessages.myProfile.error', 'error');
        }
      })
    );
  }

  closeModal(): void {
    const closeButton = document.querySelector('[data-bs-dismiss="modal"]') as HTMLElement;
    if (closeButton) {
      closeButton.click();
    }
  }
}