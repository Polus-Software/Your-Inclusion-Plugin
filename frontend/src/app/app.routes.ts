import { Routes } from '@angular/router';
import { RegistrationPageComponent } from './registration-page/registration-page.component';
import { HomeComponent } from './home/home.component';
import { ConfigurationUIComponent } from './configuration-ui/configuration-ui.component';
import { PurchasePlanComponent } from './purchase-plan/purchase-plan.component';
import { WebsiteUrlComponent } from './website-url/website-url.component';
import { SignINComponent } from './sign-in/sign-in.component';
import { ScriptGenerationSectionComponent } from './script-generation-section/script-generation-section.component';
import { MyOrdersSectionComponent } from './my-orders-section/my-orders-section.component';
import { AuthGuardService } from './services/auth-guard.service';
import { MyProfileComponent } from './my-profile/my-profile.component';
import { PaymentConfirmationPageComponent } from './payment-confirmation-page/payment-confirmation-page.component';
import { ToastComponentComponent } from './shared/toast-component/toast-component.component';
import { ScanHistoryComponent } from './scan-history/scan-history.component';

export const routes: Routes = [
    { path: '', redirectTo: "en-US/home", pathMatch: 'full' },
    { path: ':lang/home', component: HomeComponent, },
    { path: ':lang/sign-IN', component: SignINComponent },
    { path: ':lang/registration-page', component: RegistrationPageComponent },
    { path: ':lang/configuration-ui', component: ConfigurationUIComponent, canActivate: [AuthGuardService], data: { role: 'endUser' } },
    { path: ':lang/purchase-plan', component: PurchasePlanComponent, canActivate: [AuthGuardService], data: { role: 'endUser' } },
    { path: ':lang/website-url', component: WebsiteUrlComponent, canActivate: [AuthGuardService], data: { role: 'endUser' } },
    { path: ':lang/generate-script', component: ScriptGenerationSectionComponent, canActivate: [AuthGuardService], data: { role: 'endUser' } },
    { path: ':lang/my-orders', component: MyOrdersSectionComponent, canActivate: [AuthGuardService], data: { role: 'endUser' } },
    { path: ':lang/user-profile', component: MyProfileComponent, canActivate: [AuthGuardService], data: { role: 'endUser' } },
    { path: ':lang/payment-status', component: PaymentConfirmationPageComponent, canActivate: [AuthGuardService], data: { role: 'endUser' } },
    { path: 'toast', component: ToastComponentComponent },
    {
        path: ':lang/forgotpassword-email',
        loadComponent: () => import('./forget-password/forget-password.component').then(module => module.ForgetPasswordComponent)
    },
    {
        path: 'forgotpassword',
        loadComponent: () => import('./create-new-password/create-new-password.component').then(module => module.CreateNewPasswordComponent)
    },
    {
        path: 'paymentinitialized',
        loadComponent: () => import('./payment-initialized/payment-initialized.component').then(module => module.PaymentInitializedComponent)
    },
    {
        path: 'paymentcancelled',
        loadComponent: () => import('./payment-cancelled/payment-cancelled.component').then(module => module.PaymentCancelledComponent)
    },
    {
        path: 'admin/dashboard',
        loadComponent: () => import('./admin-page/admin-dashboard/admin-dashboard.component').then(module => module.AdminDashboardComponent), canActivate: [AuthGuardService], data: { role: 'admin' }
    },
    {
        path: 'admin/login',
        loadComponent: () => import('./admin-page/admin-login/admin-login.component').then(module => module.AdminLoginComponent)
    },
    {
        path: ':lang/compatibilitytest/websiteURLcompatible',
        loadComponent: () => import('./compatability-test/website-url-compatible/website-url-compatible.component').then(module => module.WebsiteURLCompatibleComponent)
    },
    {
        path: ':lang/compatibilitytest/websiteURLreport',
        loadComponent: () => import('./compatability-test/website-url-report/website-url-report.component').then(module => module.WebsiteURLReportComponent)
    },
    {
        path: 'admin/dashboard/payment-period',
        loadComponent: () => import('./admin-page/payment-period/payment-period.component').then(module => module.PaymentPeriodComponent), canActivate: [AuthGuardService], data: { role: 'admin' }
    },
    {
        path: 'admin/dashboard/purchase-plan',
        loadComponent: () => import('./admin-page/adminPurchasePlan/adminPurchasePlan.component').then(module => module.AdminPurchasePlanComponent), canActivate: [AuthGuardService], data: { role: 'admin' }
    },
    {
        path: 'admin/dashboard/discount-coupon',
        loadComponent: () => import('./admin-page/discountCoupon/discountCoupon.component').then(module => module.DiscountCouponComponent), canActivate: [AuthGuardService], data: { role: 'admin' }
    },
    { path: ':lang/scan-history', component: ScanHistoryComponent, canActivate: [AuthGuardService], data: { role: 'endUser' } }
];
