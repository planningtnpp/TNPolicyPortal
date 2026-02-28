import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GoogleFormService {
    private searchApiUrl = environment.searchApiUrl;
    private apiUrl = environment.apiUrl;
    
  private formUrl = `${this.searchApiUrl}/fetchFromS3`;
  constructor(private http: HttpClient) {}

  submitBookingForm(formData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const params = {
        'entry.884493405': formData.name || '',
        'entry.2052989265': formData.phone || '',
        'entry.350106250': formData.email || '',
        'entry.1414231194': formData.visitorType || '',
        'entry.1609117039': formData.institution || '',
        'entry.1153139996': formData.numberOfVisitors || '',
        'entry.1526426682': formData.entity || '',
        'entry.237306254': formData.nodalPerson || '',
        'entry.19848162': formData.preferredDateOfVisit || '',
        'entry.1823842529': formData.timeOfVisit || '',
        'entry.1084296030': formData.additionalInfo || ''
      };

      const payload = {
        formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSed8LyTuOQ1cC0kbSQ3fWXLOrah_xBnF5vMx-qy5cCCg59glw/formResponse',
        entries: params
      }

      this.http.post(this.formUrl, payload, {
        headers: {
          'Content-Type': 'application/json'
        },
        responseType: 'text'
      }).subscribe(
        (response) => {
          resolve({
            success: true,
            message: 'Thank you! Your booking request has been submitted successfully.'
          });
        },
        (error) => {
          // Google Forms doesn't return CORS headers, so we treat all responses as success
          resolve({
            success: true,
            message: 'Thank you! Your booking request has been submitted successfully.'
          });
        }
      );
    });
  }

  async registerRequestor(requestData: any): Promise<any> {
    return await firstValueFrom(this.http.post<any>(`${this.apiUrl}/registerRequestor`, requestData));
  }
}
