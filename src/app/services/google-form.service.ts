import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class GoogleFormService {
  private formUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSed8LyTuOQ1cC0kbSQ3fWXLOrah_xBnF5vMx-qy5cCCg59glw/formResponse';

  constructor(private http: HttpClient) {}

  submitBookingForm(formData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const params = new HttpParams()
        .set('entry.884493405', formData.name || '')
        .set('entry.2052989265', formData.phone || '')
        .set('entry.350106250', formData.email || '')
        .set('entry.1414231194', formData.visitorType || '')
        .set('entry.1609117039', formData.institution || '')
        .set('entry.1153139996', formData.numberOfVisitors || '')
        .set('entry.1526426682', formData.entity || '')
        .set('entry.237306254', formData.nodalPerson || '')
        .set('entry.19848162', formData.preferredDateOfVisit || '')
        .set('entry.1823842529', formData.timeOfVisit || '')
        .set('entry.1084296030', formData.additionalInfo || '');

      this.http.post(this.formUrl, params.toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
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
}
