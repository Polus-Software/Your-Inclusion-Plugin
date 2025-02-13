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
import { InvoiceGeneratorComponent } from './invoice-generator/invoice-generator.component';
import { ToastComponentComponent } from './shared/toast-component/toast-component.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { CreateNewPasswordComponent } from './create-new-password/create-new-password.component';
import { PaymentInitializedComponent } from './payment-initialized/payment-initialized.component';
import { PaymentCancelledComponent } from './payment-cancelled/payment-cancelled.component';
import { AdminDashboardComponent } from './admin-page/admin-dashboard/admin-dashboard.component';
import { AdminLoginComponent } from './admin-page/admin-login/admin-login.component';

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
    { path: 'generated-invoice', component: InvoiceGeneratorComponent },
    { path: ':lang/forgotpassword-email', component: ForgetPasswordComponent },
    { path: ':lang/forgotpassword', component: CreateNewPasswordComponent },
    { path: 'paymentinitialized', component: PaymentInitializedComponent },
    { path: 'paymentcancelled', component: PaymentCancelledComponent },
    { path: 'admin/login', component: AdminLoginComponent },
    { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [AuthGuardService], data: { role: 'admin' } },
    {
        path: ':lang/compatabilitytest/websiteURLcompatible',
        loadComponent: () => import('./compatability-test/website-url-compatible/website-url-compatible.component').then(m => m.WebsiteURLCompatibleComponent)
    },
    {
        path: ':lang/compatabilitytest/websiteURLreport',
        loadComponent: () => import('./compatability-test/website-url-report/website-url-report.component').then(m => m.WebsiteURLReportComponent)
    },
];
