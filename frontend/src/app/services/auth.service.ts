import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, tap, timer } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // API Endpoints
  private apiUrl = 'api/user/login';
  private registerUrl = '/api/user';
  private getLanguage = '/api/Language/';
  private getPayment = '/api/paymentPeriod';
  private pluginDetails = '/api/PluginDetail';
  private pluginDetailsGet = '/api/PluginDetail/user';
  private userProfile = '/api/user';
  private resetPasswordUrl = '/api/user/resetpassword';
  private configurationDetails = 'api/plugindetail/';
  private forgetPasswordApi = 'api/user/forgotpassword/';
  private changePasswordApi = 'api/user/resetforgotpassword/';
  private paymentPost = 'api/payment/execute';
  private assistance = '/api/contact';
  private refreshTokenAPI = 'api/user/refresh';
  private invoiceBaseURL = '/api/PluginDetail/invoice'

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
    // const headers = this.postDataWithLanguage();
    return this.http.post(this.apiUrl, credentials);
  }

  /**
   * Register a new user.
   * @param user - New user object.
   * @returns Observable with the API response.
   */
  registerNewUser(user: any): Observable<any> {
    // const headers = this.postDataWithLanguage();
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
    // const headers = this.postDataWithLanguage();
    return this.http.get(this.getLanguage);
  }

  /**
   * Get payment period information.
   * @returns Observable with the payment period data.
   */
  getPaymentPeriod(): Observable<any> {
    // const headers = this.postDataWithLanguage();
    return this.http.get(this.getPayment);
  }

  /**
   * Post payment period information.
   * @returns Observable with the payment to the database.
   */
  postPaymentDetails(paymentDetails: any): Observable<any> {
    // const headers = this.postDataWithLanguage();
    return this.http.post(this.paymentPost, paymentDetails);
  }

  /**
   * Request assistance.
   * @param contactDetails - Contact details for assistance.
   * @returns Observable with the assistance request response.
   */
  needAssistance(contactDetails: any): Observable<any> {
    // const headers = this.postDataWithLanguage();
    return this.http.post(this.assistance, contactDetails);
  }

  /**
   * Send reset password link to the email.
   * @param email - User's email address.
   * @returns Observable with the response.
   */
  forgotPassword(email: any): Observable<any> {
    // const headers = this.postDataWithLanguage();
    return this.http.post(this.forgetPasswordApi, email);
  }

  /**
   * Set new password.
   * @param newPassword - New password.
   * @returns Observable with the response.
   */
  createNewPassword(newPassword: any): Observable<any> {
    // const headers = this.postDataWithLanguage();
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

  getAdminPayment(pageNumber: number, pageSize: number): Observable<any> {
    const params = {
      pageNumber: pageNumber.toString(),
      pageSize: pageSize.toString(),
    };

    return this.http.get('api/admin/payments', { params });
  }

  getPluginsPerMonth(currentYear: any): Observable<any> {
    const params = {
      year: currentYear.toString(),
    }
    return this.http.get('api/admin/pluginspermonth', { params });
  }

  getIncomePerMonth(currentYear: any): Observable<any> {
    const params = {
      year: currentYear.toString(),
    }
    return this.http.get('api/admin/paymentspermonth', { params });
  }

  getAdminPluginDetails(pageNumber: number, pageSize: number): Observable<any> {
    const params = {
      pageNumber: pageNumber.toString(),
      pageSize: pageSize.toString(),
    };

    return this.http.get('api/admin/plugindetails', { params });
  }

  getAdminCounts(currentYear: any): Observable<any> {
    const params = {
      year: currentYear.toString(),
    }

    return this.http.get('api/admin/counts', { params });
  }

  //   /**
  //    * Create an HTTP authorization header.
  //    * @returns HttpHeaders object with the Authorization header set.
  //    */
  //   private createAuthorizationHeader(): HttpHeaders {
  //     return new HttpHeaders({
  //       'Content-Type': 'application/json',
  //       Authorization: `Bearer ${this.getToken()}`,
  //     });
  //   }

  //   /**
  //    * Create an HTTP language header.
  //    * @returns HttpHeaders object with the current language.
  //    */
  //   private postDataWithLanguage(): HttpHeaders {
  //     const currentLanguage = localStorage.getItem('language') || 'en-US';
  //     return new HttpHeaders({
  //       'Accept-Language': currentLanguage,
  //     });
  //   }

  //   /**
  //    * Create an HTTP authorization header with language.
  //    * @returns HttpHeaders object with both Authorization and Accept-Language headers.
  //    */
  //   private createAuthorizationHeaderWithLanguage(): HttpHeaders {
  //     const currentLanguage = localStorage.getItem('language') || 'en-US';
  //     return new HttpHeaders({
  //       'Content-Type': 'application/json',
  //       Authorization: `Bearer ${this.getToken()}`,
  //       'Accept-Language': currentLanguage,
  //     });
  //   }
}