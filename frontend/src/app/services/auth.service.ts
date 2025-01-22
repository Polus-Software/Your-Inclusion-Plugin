import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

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

  // Token Key
  private tokenKey = 'authToken';

  // Dependency Injection
  private http = inject(HttpClient);
  private router = inject(Router);

  /**
   * Sign in a user with credentials.
   * @param credentials - Object containing email and password.
   * @returns Observable with the API response.
   */
  signIn(credentials: { email: string; password: string }): Observable<any> {
    const headers = this.postDataWithLanguage();
    return this.http.post(this.apiUrl, credentials, { headers });
  }

  /**
   * Register a new user.
   * @param user - New user object.
   * @returns Observable with the API response.
   */
  registerNewUser(user: any): Observable<any> {
    const headers = this.postDataWithLanguage();
    return this.http.post(this.registerUrl, user, { headers });
  }

  /**
   * Save plugin details.
   * @param pluginDetails - Details of the plugin to save.
   * @returns Observable with the API response.
   */
  savePluginDetails(pluginDetails: any): Observable<any> {
    const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.post(this.pluginDetails, pluginDetails, { headers });
  }

  /**
   * Edit plugin details.
   * @param pluginDetails - Details of the plugin to edit.
   * @returns Observable with the API response.
   */

  updatePluginDetails(pluginDetails: any): Observable<any> {
    const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.put(this.pluginDetails, pluginDetails, { headers });
  }

  /**
   * Get plugin details for the user.
   * @returns Observable with the plugin details.
   */
  getPluginDetails(): Observable<any> {
    const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.get(this.pluginDetailsGet, { headers });
  }
  /**
   * Get plugin configuration for the user.
   * @returns Observable with the plugin configuration.
   */
  getPluginConfigurations(id: number): Observable<any> {
    const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.get(`${this.configurationDetails}${id}`, { headers });
  }

  /**
   * Edit plugin details.
   * @param password - New password.
   * @returns Observable with the API response.
   */
  resetPassword(password: string): Observable<any> {
    const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.post(this.resetPasswordUrl, password, { headers });
  }

  /**
   * Logout the current user and clear local storage.
   */
  logout(): void {
    const keysToRemove = ['authToken', 'userProfile'];
    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
    });
    const currentLanguage = localStorage.getItem('language') || 'en-US'
    this.router.navigate([`/${currentLanguage}/home`]);
  }

  /**
   * Get user profile data.
   * @returns Observable with the user's profile.
   */
  getUserProfile(): Observable<any> {
    const headers = this.createAuthorizationHeaderWithLanguage();
    return this.http.get(this.userProfile, { headers });
  }

  /**
   * Get the user's preferred language.
   * @returns Observable with the language data.
   */
  getUserLanguage(): Observable<any> {
    const headers = this.postDataWithLanguage();
    return this.http.get(this.getLanguage, { headers });
  }

  /**
   * Get payment period information.
   * @returns Observable with the payment period data.
   */
  getPaymentPeriod(): Observable<any> {
    const headers = this.postDataWithLanguage();
    return this.http.get(this.getPayment, { headers });
  }

  /**
   * Post payment period information.
   * @returns Observable with the payment to the database.
   */

  postPaymentDetails(paymentDetails: any): Observable<any> {
    const headers = this.postDataWithLanguage();
    return this.http.post(this.paymentPost, paymentDetails, { headers })
  }

  needAssistance(contactDetails: any): Observable<any> {
    const headers = this.postDataWithLanguage();
    return this.http.post(this.assistance, contactDetails, { headers });
  }

  /**
 * Set New password.
 * @returns Send a mail with reset password link.
 */

  forgotPassword(email: any): Observable<any> {
    const headers = this.postDataWithLanguage();
    return this.http.post(this.forgetPasswordApi, email, { headers });
  }

  /**
 * Set New password.
 * @returns Send a mail with reset password link.
 */

  createNewPassword(newPassword: any): Observable<any> {
    const headers = this.postDataWithLanguage();
    return this.http.post(this.changePasswordApi, newPassword, { headers });
  }

  /**
   * Save the authentication token to local storage.
   * @param token - The token to save.
   */
  saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  /**
   * Retrieve the authentication token from local storage.
   * @returns The saved token or null if not found.
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }


  /**
   * Check if the user is logged in.
   * @returns True if a token exists, false otherwise.
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
   * Create an HTTP authorization header.
   * @returns HttpHeaders object with the Authorization header set.
   */
  private createAuthorizationHeader(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.getToken()}`,
    });
  }

  /**
 * Create an HTTP language header.
 * @returns HttpHeaders object with the  current language the site is.
 */
  private postDataWithLanguage(): HttpHeaders {
    const currentLanguage = localStorage.getItem('language') || 'en-US'
    return new HttpHeaders({
      'Accept-Language': currentLanguage
    })
  }

  /**
   * Create an HTTP authorization header with language.
   * @returns HttpHeaders object with both Authorization and Accept-Language headers.
   */
  private createAuthorizationHeaderWithLanguage(): HttpHeaders {
    const currentLanguage = localStorage.getItem('language') || 'en-US';

    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.getToken()}`,
      'Accept-Language': currentLanguage,
    });
  }
}
