import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { AISuggestions, CompatabilityReport } from './Compatibility.model';
import { SHOW_SPINNER } from '../shared/spinner/spinner.component';

interface UserProfile {
    id: number;
    username: string;
    email: string;
    name: string;
    contentTypeAlias: string;
}

@Injectable({
    providedIn: 'root',
})
export class CompatibilityService {
    private http = inject(HttpClient);

    private apiUrl = 'http://10.199.100.54:8000/scan';
    private AISuggestions = 'http://10.199.100.54:8000/scanwithai';
    private fullDomain = 'http://10.199.100.54:8000/scanfullpage';

    private dataSubject = new BehaviorSubject<CompatabilityReport | null>(null);
    private AIData = new BehaviorSubject<AISuggestions | null>(null);
    data$: Observable<CompatabilityReport | null> = this.dataSubject.asObservable();
    aiData$: Observable<AISuggestions | null> = this.AIData.asObservable();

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


    fetchAISuggestions(queryUrl: string) {
        this.clearAISuggestions();
        const payload = { url: queryUrl };
        this.http.post<AISuggestions>(this.AISuggestions, payload, {
            context: new HttpContext().set(SHOW_SPINNER, false)
        }).subscribe({
            next: (response) => {
                this.AIData.next(response);
            },
            error: (err) => {
                console.error('Error fetching AI suggestions:', err);
                this.AIData.next(null);
            }
        });
    }

    fullDomainScan(url: string, userProfile: UserProfile): Observable<any> {
        const payload = {
            url,
            userProfile
        };
        return this.http.post(this.fullDomain, payload);
    }
    clearData(): void {
        this.dataSubject.next(null);
    }

    clearAISuggestions(): void {
        this.AIData.next(null);
    }

}
