import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { CompatabilityReport } from './Compatability.model';

@Injectable({
    providedIn: 'root',
})
export class CompatabilityService {
    private http = inject(HttpClient);

    private apiUrl = 'http://10.199.100.54:8000/scan';
    private dataSubject = new BehaviorSubject<CompatabilityReport | null>(null);
    data$: Observable<CompatabilityReport | null> = this.dataSubject.asObservable();

    // constructor(private http: HttpClient) { }

    // fetchData() {
    //     this.http.get<CompatabilityReport>(this.apiUrl).subscribe({
    //         next: (response) => {
    //             this.dataSubject.next(response);
    //         },
    //         error: (err) => {
    //             console.error('Error fetching compatibility data:', err);
    //             this.dataSubject.next(null);
    //         }
    //     });
    // }

    fetchData(queryUrl: string) {
        this.clearData();
        const payload = { url: queryUrl };
        this.http.post<CompatabilityReport>(this.apiUrl, payload).subscribe({
            next: (response) => {
                this.dataSubject.next(response);
            },
            error: (err) => {
                console.error('Error fetching compatibility data:', err);
                this.dataSubject.next(null);
            }
        });
    }

    clearData(): void {
        this.dataSubject.next(null);
    }
}
