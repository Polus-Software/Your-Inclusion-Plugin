import { Component, ElementRef, HostListener, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { ToastServiceService } from '../../services/toast-service.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChangePasswordRequest } from '../admin.interface';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-admin-header',
  imports: [FormsModule, CommonModule],
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.scss']
})
export class AdminHeaderComponent implements OnDestroy {
  $subscription = new Subscription();
  isScrolled = false;
  isSideMenuOpen = false;
  changePassword: ChangePasswordRequest = { email: "", oldPassword: "", newPassword: "" };
  // Define a scroll threshold constant for clarity
  private readonly scrollThreshold = 50;

  @ViewChild('sideMenu', { static: false }) sideMenu!: ElementRef;

  constructor(private _authService : AuthService, private _toastService: ToastServiceService, private _router: Router, private _elementRef: ElementRef) {
  }

  ngOnDestroy(): void {
      this.$subscription.unsubscribe();
  }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const offset = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    this.isScrolled = offset > this.scrollThreshold;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    // If the side menu is open and the click target is not within the side menu...
    if (this.isSideMenuOpen && !this.sideMenu?.nativeElement.contains(event.target)) {
      // ...and the click target is not the hamburger icon, close the menu.
      const HAMBURGER_ICON = this._elementRef.nativeElement.querySelector('.fa-bars');
      const CLICKED_ON_HAMBURGER = HAMBURGER_ICON?.contains(event.target as Node);
      if (!CLICKED_ON_HAMBURGER) {
        this.isSideMenuOpen = false;
      }
    }
  }

  toggleSideMenu(): void {
    this.isSideMenuOpen = !this.isSideMenuOpen;
  }

  onLogout(): void {
    this._authService.logout();
  }

  resetPassword(): void {
   this.$subscription.add(this._authService.resetPassword(this.changePassword).subscribe({
      next: (response: any) => {
        if (response?.success) {
          this._toastService.showToast('toastMessages.myProfile.success', 'success');
        } else {
          this._toastService.showToast(response?.message || 'An error occurred', 'error');
        }
        this.closeModal();
      },
      error: () => {
        this._toastService.showToast('Something went wrong, Please try again', 'error');
        this.closeModal();
      }
    }));
  }

  closeModal(): void {
    const closeButton = document.querySelector('[data-bs-dismiss="modal"]') as HTMLElement;
    if (closeButton) {
      closeButton.click();
    }
  }

  navigateToPaymentPeriod(): void {
    this._router.navigateByUrl("admin/dashboard/payment-period");
  }

  navigateToDashboard(): void {
    this._router.navigateByUrl("admin/dashboard");
  }

  navigateToPurchasePlan(): void {
    this._router.navigateByUrl("admin/dashboard/purchase-plan");
  }
  navigateToDiscountCoupon(): void {
    this._router.navigateByUrl("admin/dashboard/discount-coupon");
  }
}


