import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import apis from '../../../public/assets/api.config';
import { SHOW_SPINNER } from '../shared/spinner/spinner.component';
import { ScanHistoryResponse } from '../scan-history/scan-history.component';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  BASE_URL = apis.BASE_URL;
  private getLanguage = this.BASE_URL + '/api/Language/';
  private getPayment = this.BASE_URL + '/api/paymentPeriod';
  private pluginDetails = this.BASE_URL + '/api/PluginDetail';
  private pluginDetailsGet = this.BASE_URL + '/api/PluginDetail/user';
  private userProfile = this.BASE_URL + '/api/user';
  private configurationDetails = this.BASE_URL + '/api/plugindetail/';
  private paymentPost = this.BASE_URL + '/api/payment/execute';
  private assistance = this.BASE_URL + '/api/contact';
  private invoiceBaseURL = this.BASE_URL + '/api/PluginDetail/invoice';
  private adminCounts = this.BASE_URL + '/api/admin/counts';
  private validateDiscountCouponAPI = this.BASE_URL + '/api/Admin/validateDiscountCoupon';
  private downloadScanResult = this.BASE_URL + '/api/WebsiteScanner/downloadScanResult';
  private fetchScanHistory = this.BASE_URL + '/api/WebsiteScanner/fetchScanHistory';


  private http = inject(HttpClient);

  savePluginDetails(pluginDetails: any): Observable<any> {
    return this.http.post(this.pluginDetails, pluginDetails);
  }

  updatePluginDetails(pluginDetails: any): Observable<any> {
    return this.http.put(this.pluginDetails, pluginDetails);
  }

  getPluginDetails(): Observable<any> {
    return this.http.get(this.pluginDetailsGet);
  }

  getPluginConfigurations(id: number): Observable<any> {
    return this.http.get(`${this.configurationDetails}${id}`);
  }

  getUserProfile(): Observable<any> {
    return this.http.get(this.userProfile);
  }

  getUserLanguage(): Observable<any> {
    return this.http.get(this.getLanguage);
  }

  getPaymentPeriod(): Observable<any> {
    return this.http.get(this.getPayment);
  }

  postPaymentDetails(paymentDetails: any): Observable<any> {
    return this.http.post(this.paymentPost, paymentDetails, {
      context: new HttpContext().set(SHOW_SPINNER, false)
    });
  }
  needAssistance(contactDetails: any): Observable<any> {
    return this.http.post(this.assistance, contactDetails);
  }

  generateInvoice(pluginID: any): Observable<any> {
    const url = `${this.invoiceBaseURL}/${pluginID}`;
    return this.http.get(url);
  }

  getAdminCounts(currentYear: any): Observable<any> {
    const params = { year: currentYear.toString() };
    return this.http.get(this.adminCounts, { params });
  }

  validateCoupon(coupon: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.validateDiscountCouponAPI}/${coupon}`);
  }

  fetchScanHistoryDetails(email: string): Observable<ScanHistoryResponse> {
    const params = new HttpParams().set('email', email);
    return this.http.get<ScanHistoryResponse>(this.fetchScanHistory, { params });
  }

  downloadFile(filePath: string, email: string) {
    const params = new HttpParams()
      .set('filePath', filePath)
      .set('email', email);
    return this.http.get(this.downloadScanResult, {
      params,
      responseType: 'blob'
    });
  }
}