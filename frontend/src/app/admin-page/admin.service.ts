import { Injectable } from '@angular/core';
import apis from '../../../public/assets/api.config';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardStats, DiscountCoupon, DiscountCouponResponse, MonthlyData, MonthlySumResponse, PaymentPeriodDetails } from './admin.interface';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  constructor(private _httpService: HttpClient) { }

  BASE_URL = apis.BASE_URL;
  private adminCounts = this.BASE_URL + '/api/admin/counts';
  private pluginsPerMonth = this.BASE_URL + '/api/admin/pluginspermonth';
  private paymentsPerMonth = this.BASE_URL + '/api/admin/paymentspermonth';
  private getpaymentperioddetails = this.BASE_URL + '/api/PaymentPeriod/getpaymentperioddetails';
  private addpaymentperiod = this.BASE_URL + '/api/PaymentPeriod/addpaymentperiod';
  private updatepaymentperiod = this.BASE_URL + '/api/PaymentPeriod/updatepaymentperiod';
  private deletepaymentperiod = this.BASE_URL + '/api/PaymentPeriod/deletepaymentperiod';
  private adminPluginDetails = this.BASE_URL + '/api/admin/plugindetails';
  private adminPayments = this.BASE_URL + '/api/admin/payments';
  private pluginDetails = this.BASE_URL + '/api/admin/purchaseAdminPlugin';
  private fetchAdminPlugin = this.BASE_URL + '/api/admin/fetchAdminPlugin';
  private updateAdminPlugin = this.BASE_URL + '/api/admin/updateAdminPlugin';
  private deleteAdminPlugin = this.BASE_URL + '/api/admin/deleteAdminPlugin';
  private addDiscountCouponAPI = this.BASE_URL + '/api/Admin/addDiscountCoupon';
  private fetchDiscountCouponAPI = this.BASE_URL + '/api/Admin/fetchDiscountCoupon';
  private updateDiscountCouponAPI = this.BASE_URL + '/api/Admin/updateDiscountCoupon';
  private deleteDiscountCouponAPI = this.BASE_URL + '/api/Admin/deleteDiscountCoupon';

  getAdminCounts(currentYear: any): Observable<DashboardStats> {
    const params = {
      year: currentYear.toString(),
    }
    return this._httpService.get<DashboardStats>(this.adminCounts, { params });
  }

  /**
 * Get the number of plugins used per month for a given year.
 * @param currentYear - The year for which the data is requested.
 * @returns Observable with the plugins per month data.
 */
  getPluginsPerMonth(currentYear: any): Observable<MonthlyData> {
    const params = {
      year: currentYear.toString(),
    }
    return this._httpService.get<MonthlyData>(this.pluginsPerMonth, { params });
  }

  /**
   * Get the income per month for a given year.
   * @param currentYear - The year for which the data is requested.
   * @returns Observable with the income per month data.
   */
  getIncomePerMonth(currentYear: any): Observable<MonthlySumResponse> {
    const params = {
      year: currentYear.toString(),
    }
    return this._httpService.get<MonthlySumResponse>(this.paymentsPerMonth, { params });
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
    return this._httpService.get(this.adminPluginDetails, { params });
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

    return this._httpService.get(this.adminPayments, { params });
  }

  getAllPaymentPeriodDetails(): Observable<PaymentPeriodDetails[]> {
    return this._httpService.get<PaymentPeriodDetails[]>(this.getpaymentperioddetails);
  }

  addPaymentPeriod(paymentPeriod: PaymentPeriodDetails): Observable<PaymentPeriodDetails> {
    return this._httpService.post<PaymentPeriodDetails>(this.addpaymentperiod, paymentPeriod);
  }

  editPaymentPeriod(paymentPeriod: PaymentPeriodDetails): Observable<PaymentPeriodDetails> {
    return this._httpService.put<PaymentPeriodDetails>(this.updatepaymentperiod, paymentPeriod);
  }

  deletePaymentPeriod(id: number): Observable<boolean> {
    return this._httpService.delete<boolean>(`${this.deletepaymentperiod}/${id}`);
  }

  adminPlanPurchase(pluginDetails: any): Observable<any> {
    return this._httpService.post(this.pluginDetails, pluginDetails);
  }

  getPluginDetails(): Observable<any> {
    return this._httpService.get<any>(this.fetchAdminPlugin);
  }

  editAdminPluginPurchase(pluginDetails: any): Observable<any> {
    return this._httpService.put(this.updateAdminPlugin, pluginDetails);
  }

  deletePlugin(id: number): Observable<boolean> {
    return this._httpService.delete<boolean>(`${this.deleteAdminPlugin}/${id}`);
  }
  
  addDiscountCoupon(discountCoupon: DiscountCoupon): Observable<DiscountCoupon> {
    return this._httpService.post<DiscountCoupon>(this.addDiscountCouponAPI, discountCoupon);
  }

  getDiscountCoupons(): Observable<DiscountCouponResponse> {
    return this._httpService.get<DiscountCouponResponse>(this.fetchDiscountCouponAPI);
  }

  editDiscountCoupon(discountCoupon: DiscountCoupon): Observable<DiscountCoupon> {
    return this._httpService.put<DiscountCoupon>(this.updateDiscountCouponAPI, discountCoupon);
  }

  deletedCoupon(id: number): Observable<boolean> {
    return this._httpService.delete<boolean>(`${this.deleteDiscountCouponAPI}/${id}`);
  }

}
