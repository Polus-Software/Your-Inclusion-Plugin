import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, tap, timer } from 'rxjs';
import { PaymentPeriodDetails } from '../admin-page/payment-period/payment-period.interface';
import apis from '../../../public/assets/api.config';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // API Endpoints
  BASE_URL =  apis.BASE_URL;
  private apiUrl = this.BASE_URL + '/api/user/login';
  private registerUrl = this.BASE_URL + '/api/user';
  private getLanguage = this.BASE_URL + '/api/Language/';
  private getPayment = this.BASE_URL + '/api/paymentPeriod';
  private pluginDetails = this.BASE_URL + '/api/PluginDetail';
  private pluginDetailsGet = this.BASE_URL + '/api/PluginDetail/user';
  private userProfile = this.BASE_URL + '/api/user';
  private resetPasswordUrl = this.BASE_URL + '/api/user/resetpassword';
  private configurationDetails = this.BASE_URL + '/api/plugindetail/';
  private forgetPasswordApi = this.BASE_URL + '/api/user/forgotpassword/';
  private changePasswordApi = this.BASE_URL + '/api/user/resetforgotpassword/';
  private paymentPost = this.BASE_URL + '/api/payment/execute';
  private assistance = this.BASE_URL + '/api/contact';
  private refreshTokenAPI = this.BASE_URL + '/api/user/refresh';
  private invoiceBaseURL = this.BASE_URL + '/api/PluginDetail/invoice';
  private pluginsPerMonth = this.BASE_URL + '/api/admin/pluginspermonth';
  private paymentsPerMonth = this.BASE_URL + '/api/admin/paymentspermonth';
  private adminPluginDetails = this.BASE_URL + '/api/admin/plugindetails';
  private adminCounts = this.BASE_URL + '/api/admin/counts';
  private adminPayments = this.BASE_URL + '/api/admin/payments';
  private getpaymentperioddetails =   this.BASE_URL +'/api/PaymentPeriod/getpaymentperioddetails';
  private addpaymentperiod =   this.BASE_URL +'/api/PaymentPeriod/addpaymentperiod';
  private updatepaymentperiod =  this.BASE_URL +'/api/PaymentPeriod/updatepaymentperiod';
  private deletepaymentperiod = this.BASE_URL + '/api/PaymentPeriod/deletepaymentperiod';


  // Token Key
  private tokenKey = 'authToken';
  private refreshTokenKey = 'refreshToken';

  private http = inject(HttpClient);
  private router = inject(Router);

  refreshAccessToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      // If there's no refresh token, log the user out
      this.logout();
      return new Observable((observer) => {
        observer.next(null);
        observer.complete();
      });
    }

    return this.http.post<any>(this.refreshTokenAPI, { refreshToken }).pipe(
      tap((response) => {
        if (response?.accessToken && response?.refreshToken) {
          this.saveToken(response.accessToken);
          this.saveRefreshToken(response.refreshToken);
        }
      })
    );
  }

  /**
   * Sign in a user with credentials.
   * @param credentials - Object containing email and password.
   * @returns Observable with the API response.
   */
  signIn(credentials: { email: string; password: string }): Observable<any> {

    return this.http.post(this.apiUrl, credentials);
  }

  /**
   * Register a new user.
   * @param user - New user object.
   * @returns Observable with the API response.
   */
  registerNewUser(user: any): Observable<any> {

    return this.http.post(this.registerUrl, user);
  }

  /**
   * Save plugin details.
   * @param pluginDetails - Details of the plugin to save.
   * @returns Observable with the API response.
   */
  savePluginDetails(pluginDetails: any): Observable<any> {
    // const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.post(this.pluginDetails, pluginDetails);
  }

  /**
   * Edit plugin details.
   * @param pluginDetails - Details of the plugin to edit.
   * @returns Observable with the API response.
   */
  updatePluginDetails(pluginDetails: any): Observable<any> {
    // const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.put(this.pluginDetails, pluginDetails);
  }

  /**
   * Get plugin details for the user.
   * @returns Observable with the plugin details.
   */
  getPluginDetails(): Observable<any> {
    // const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.get(this.pluginDetailsGet);
  }

  /**
   * Get plugin configuration for the user.
   * @returns Observable with the plugin configuration.
   */
  getPluginConfigurations(id: number): Observable<any> {
    // const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.get(`${this.configurationDetails}${id}`);
  }

  /**
   * Reset user password.
   * @param password - New password.
   * @returns Observable with the API response.
   */
  resetPassword(password: string): Observable<any> {
    // const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.post(this.resetPasswordUrl, password);
  }

  /**
   * Logout the current user and clear local storage.
   */
  logout(): void {
    const keysToRemove = ['authToken', 'userProfile', 'refreshToken'];
    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
    });
    const currentLanguage = localStorage.getItem('language') || 'en-US';
    this.router.navigate([`/${currentLanguage}/home`]);
  }

  /**
   * Get user profile data.
   * @returns Observable with the user's profile.
   */
  getUserProfile(): Observable<any> {
    // const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.get(this.userProfile);
  }

  /**
   * Get the user's preferred language.
   * @returns Observable with the language data.
   */
  getUserLanguage(): Observable<any> {

    return this.http.get(this.getLanguage);
  }

  /**
   * Get payment period information.
   * @returns Observable with the payment period data.
   */
  getPaymentPeriod(): Observable<any> {

    return this.http.get(this.getPayment);
  }

  /**
   * Post payment period information.
   * @returns Observable with the payment to the database.
   */
  postPaymentDetails(paymentDetails: any): Observable<any> {

    return this.http.post(this.paymentPost, paymentDetails);
  }

  /**
   * Request assistance.
   * @param contactDetails - Contact details for assistance.
   * @returns Observable with the assistance request response.
   */
  needAssistance(contactDetails: any): Observable<any> {

    return this.http.post(this.assistance, contactDetails);
  }

  /**
   * Send reset password link to the email.
   * @param email - User's email address.
   * @returns Observable with the response.
   */
  forgotPassword(email: any): Observable<any> {

    return this.http.post(this.forgetPasswordApi, email);
  }

  /**
   * Set new password.
   * @param newPassword - New password.
   * @returns Observable with the response.
   */
  createNewPassword(newPassword: any): Observable<any> {

    return this.http.post(this.changePasswordApi, newPassword);
  }

  /**
   * Sends a POST request to generate an invoice for a specific plugin.
   * @param pluginID - The unique identifier of the plugin for which the invoice is to be generated.
   * @returns Observable<any> - An observable containing the response from the API.
    */
  generateInvoice(pluginID: any): Observable<any> {
    const url = `${this.invoiceBaseURL}/${pluginID}`;
    return this.http.get(url);
  }

  /**
   * Save the authentication token to local storage.
   * @param token - The token to save.
   */
  saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  saveRefreshToken(token: string): void {
    localStorage.setItem(this.refreshTokenKey, token);
  }

  /**
   * Retrieve the authentication token from local storage.
   * @returns The saved token or null if not found.
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }

  /**
   * Check if the user is logged in.
   * @returns True if a token exists, false otherwise.
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
 * Get the admin payment data.
 * @param pageNumber - Page number for pagination.
 * @param pageSize - Page size for pagination.
 * @returns Observable with the admin payment data.
 */
  getAdminPayment(pageNumber: number, pageSize: number): Observable<any> {
    const params = {
      pageNumber: pageNumber.toString(),
      pageSize: pageSize.toString(),
    };

    return this.http.get(this.adminPayments, { params });
  }

  /**
   * Get the number of plugins used per month for a given year.
   * @param currentYear - The year for which the data is requested.
   * @returns Observable with the plugins per month data.
   */
  getPluginsPerMonth(currentYear: any): Observable<any> {
    const params = {
      year: currentYear.toString(),
    }
    return this.http.get(this.pluginsPerMonth, { params });
  }

  /**
   * Get the income per month for a given year.
   * @param currentYear - The year for which the data is requested.
   * @returns Observable with the income per month data.
   */
  getIncomePerMonth(currentYear: any): Observable<any> {
    const params = {
      year: currentYear.toString(),
    }
    return this.http.get(this.paymentsPerMonth, { params });
  }

  /**
   * Get the admin plugin details with pagination.
   * @param pageNumber - Page number for pagination.
   * @param pageSize - Page size for pagination.
   * @returns Observable with the admin plugin details.
   */
  getAdminPluginDetails(pageNumber: number, pageSize: number): Observable<any> {
    const params = {
      pageNumber: pageNumber.toString(),
      pageSize: pageSize.toString(),
    };

    return this.http.get(this.adminPluginDetails, { params });
  }

  /**
   * Get the total counts for a given year.
   * @param currentYear - The year for which the counts are requested.
   * @returns Observable with the admin counts.
   */
  getAdminCounts(currentYear: any): Observable<any> {
    const params = {
      year: currentYear.toString(),
    }

    return this.http.get(this.adminCounts, { params });
  }

  getAllPaymentPeriodDetails(): Observable<PaymentPeriodDetails[]> {
    return this.http.get<PaymentPeriodDetails[]>(this.getpaymentperioddetails);
  }

  addPaymentPeriod(paymentPeriod: any): Observable<PaymentPeriodDetails> {
    return this.http.post<PaymentPeriodDetails>(this.addpaymentperiod, paymentPeriod);
  }

  editPaymentPeriod(paymentPeriod: any): Observable<PaymentPeriodDetails> {
    return this.http.put<PaymentPeriodDetails>(this.updatepaymentperiod, paymentPeriod);
  }

  deletePaymentPeriod(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.deletepaymentperiod}/${id}`);
  }

}