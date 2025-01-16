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

export const routes: Routes = [
    { path: '', redirectTo: "en/home", pathMatch: 'full'},
    { path: ':lang/home', component: HomeComponent, },
    { path: 'sign-IN', component: SignINComponent },
    { path: 'registration-page', component: RegistrationPageComponent },
    { path: 'configuration-ui', component: ConfigurationUIComponent, canActivate: [AuthGuardService] },
    { path: 'purchase-plan', component: PurchasePlanComponent, canActivate: [AuthGuardService] },
    { path: 'website-url', component: WebsiteUrlComponent, canActivate: [AuthGuardService] },
    { path: 'generate-script', component: ScriptGenerationSectionComponent, canActivate: [AuthGuardService] },
    { path: 'my-orders', component: MyOrdersSectionComponent, canActivate: [AuthGuardService] },
    { path: 'user-profile', component: MyProfileComponent, canActivate: [AuthGuardService] },
    { path: 'payment-status', component: PaymentConfirmationPageComponent, canActivate: [AuthGuardService] },
    { path: 'toast', component: ToastComponentComponent, canActivate: [AuthGuardService] },
    { path: 'generated-invoice', component: InvoiceGeneratorComponent },
    { path: 'forgotpassword-email', component: ForgetPasswordComponent },
    { path: 'forgotpassword', component: CreateNewPasswordComponent },
];
