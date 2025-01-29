import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService {

  private authService = inject(AuthService);
  private router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRole = route.data['role'];
    if (requiredRole === this.getUserRole() && this.authService.isLoggedIn()) {
      return true;
    } else {
      if (requiredRole === 'admin') {
        this.authService.logout();
        this.router.navigate(["admin/login"]);
        return false;
      }
      const currentLanguage = localStorage.getItem('language') || 'en-US';
      this.router.navigate([`/${currentLanguage}/sign-IN`]);
      return false;
    }
  }

  getUserRole() {
    const userProfile = localStorage.getItem('userProfile');
    if (userProfile) {
      return JSON.parse(userProfile).contentTypeAlias;
    }
  }
}
