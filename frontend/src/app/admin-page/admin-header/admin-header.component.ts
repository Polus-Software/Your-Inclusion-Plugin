import { Component, ElementRef, HostListener, inject, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { ToastServiceService } from '../../services/toast-service.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DiscountCouponComponent } from "../discount-coupon/discount-coupon.component";

@Component({
  selector: 'app-admin-header',
  imports: [FormsModule, CommonModule, DiscountCouponComponent],
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.scss']
})
export class AdminHeaderComponent {
  isScrolled = false;
  isSideMenuOpen = false;
  newPassword: any = { email: "", oldPassword: "", newPassword: "" };

  private authServices = inject(AuthService);
  private toastService = inject(ToastServiceService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);

  @ViewChild('sideMenu', { static: false }) sideMenu!: ElementRef;

  // Define a scroll threshold constant for clarity
  private readonly scrollThreshold = 50;

  constructor() {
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
      const hamburgerIcon = this.elementRef.nativeElement.querySelector('.fa-bars');
      const clickedOnHamburger = hamburgerIcon?.contains(event.target as Node);
      if (!clickedOnHamburger) {
        this.isSideMenuOpen = false;
      }
    }
  }

  toggleSideMenu(): void {
    this.isSideMenuOpen = !this.isSideMenuOpen;
  }

  onLogout(): void {
    this.authServices.logout();
  }

  resetPassword(): void {
    this.authServices.resetPassword(this.newPassword).subscribe({
      next: (response) => {
        if (response?.success) {
          this.toastService.showToast('toastMessages.myProfile.success', 'success');
        } else {
          this.toastService.showToast(response?.message || 'An error occurred', 'error');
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
    const closeButton = document.querySelector('[data-bs-dismiss="modal"]') as HTMLElement;
    if (closeButton) {
      closeButton.click();
    }
  }

  navigateToCoupon(): void {
    this.router.navigateByUrl("admin/dashboard/discount-coupon");
  }
  navigateToDashboard(): void {
    this.router.navigateByUrl("admin/dashboard");
  }

  navigateToPaymentPeriod(): void {
    this.router.navigateByUrl("admin/dashboard/payment-period");
  }
}


