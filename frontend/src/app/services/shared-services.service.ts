import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

interface FormData {
  WebsiteUrl: string;
  PaymentPeriodId: number;
  LanguageIsoCode: string;
  ColorCode: string;
}

@Injectable({
  providedIn: 'root'
})
export class SharedServicesService {
  // For redirecting to previous page from login, only for compatibility Test
  public redirectFlag = false;
  public previousUrl: string = '';


  private userProfile = new BehaviorSubject<any>(this.getProfileFromLocalStorage());
  userProfile$ = this.userProfile.asObservable();

  private formData: FormData = {
    WebsiteUrl: "",
    PaymentPeriodId: 0,
    LanguageIsoCode: "",
    ColorCode: ""
  };

  setValue<K extends keyof FormData>(key: K, value: FormData[K]) {
    this.formData[key] = value;
  }

  getAllData(): FormData {
    return this.formData;
  }

  getProfileFromLocalStorage(): any {
    return JSON.parse(localStorage.getItem('userProfile') || '{}');
  }

  setUserProfile(profile: any): void {
    localStorage.setItem('userProfile', JSON.stringify(profile));
    this.userProfile.next(profile);
  }

}
