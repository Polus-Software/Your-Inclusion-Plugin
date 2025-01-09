import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ToastServiceService {

  private toastSubject = new Subject<ToastMessage>();
  toastMessages$ = this.toastSubject.asObservable();

  showToast(message: string, type: 'success' | 'error' | 'info' = 'info', duration: number = 3000) {
    this.toastSubject.next({ message, type, duration });
  }
}

export interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'info';
  duration: number;
}
