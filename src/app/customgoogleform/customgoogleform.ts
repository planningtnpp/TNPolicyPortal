import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { GoogleFormService } from '../services/google-form.service';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';

interface Country {
  name: string;
  dialCode: string;
  code: string;
}

@Component({
  selector: 'app-customgoogleform',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePickerModule, HttpClientModule, SelectModule],
  templateUrl: './customgoogleform.html',
  styleUrl: './customgoogleform.scss'
})
export class CustomgoogleformComponent implements OnInit {
  private readonly initialFieldErrors = {
    name: '',
    country: '',
    phone: '',
    email: '',
    numberOfVisitors: '',
    preferredDateOfVisit: '',
    timeOfVisit: ''
  } as const;

  formData = {
    name: '',
    country: '',
    phone: '',
    email: '',
    occupation: '',
    institution: '',
    numberOfVisitors: '',
    preferredDateOfVisit: '',
    timeOfVisit: '',
    additionalInfo: ''
  };
  isSubmitting = false;
  submitMessage = '';
  submitSuccess = false;

  fieldErrors: {
    name: string;
    country: string;
    phone: string;
    email: string;
    numberOfVisitors: string;
    preferredDateOfVisit: string;
    timeOfVisit: string;
  } = { ...this.initialFieldErrors };

  preferredDateControl: Date | null = null;
  minVisitDate: Date = new Date();
  private readonly governmentHolidays: string[] = [];
  holidayDates: Date[] = [];
  countries: Country[] = [];
  selectedCountry: Country | null = null;
  selectedDialCode: string = '';
  timeSlots = [
    { label: '10:00 AM', value: '10:00' },
    { label: '11:00 AM', value: '11:00' },
    { label: '12:00 PM', value: '12:00' },
    { label: '1:00 PM', value: '13:00' },
    { label: '2:00 PM', value: '14:00' },
    { label: '3:00 PM', value: '15:00' },
    { label: '4:00 PM', value: '16:00' },
    { label: '5:00 PM', value: '5:00 PM' }
  ];

  constructor(
    private googleFormService: GoogleFormService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    console.log('Custom Google Form Component Loaded');
    this.minVisitDate = this.computeMinVisitDate();
    this.holidayDates = this.governmentHolidays.map(d => new Date(d));
    this.loadCountries();
  }

  private loadCountries(): void {
    this.http.get<Country[]>('/assets/countries.json').subscribe({
      next: (data) => {
        this.countries = data;
        // Set India as default
        const defaultCountry = this.countries.find(c => c.code === 'IN');
        if (defaultCountry) {
          this.selectedCountry = defaultCountry;
          this.selectedDialCode = defaultCountry.dialCode;
          this.formData.country = defaultCountry.name;
        }
      },
      error: (err) => {
        console.error('Error loading countries:', err);
      }
    });
  }

  onCountryChange(countryName: string): void {
    const country = this.countries.find(c => c.name === countryName);
    if (country) {
      this.selectedCountry = country;
      this.selectedDialCode = country.dialCode;
      this.formData.country = country.name;
    }
  }

  onPhoneInput(event: any): void {
    // Remove any non-numeric characters
    const value = event.target.value.replace(/[^0-9]/g, '');
    this.formData.phone = value;
    event.target.value = value;
  }

  onPhoneKeyPress(event: any): void {
    // Allow only numeric keys
    const key = event.key;
    if (key && !key.match(/[0-9]/)) {
      event.preventDefault();
    }
  }

  async submitForm(): Promise<void> {
    const isValid = this.validateRequiredFields();
    if (!isValid) {
      return;
    }

    this.isSubmitting = true;
    this.submitMessage = '';

    try {
      const result = await this.googleFormService.submitBookingForm(this.formData);
      this.submitSuccess = result.success;
      this.submitMessage = result.message;

      if (result.success) {
        // Register the requestor with the API
        await this.registerRequestor();
        this.resetForm();
        setTimeout(() => {
          // this.startRedirectCountdown();
        }, 3000);
      }
    } catch (error) {
      this.submitSuccess = false;
      this.submitMessage = 'An error occurred while submitting. Please try again.';
      console.error('Error:', error);
    } finally {
      this.isSubmitting = false;
    }
  }

  clearForm(): void {
    this.resetForm();
    this.clearFieldErrors();
    this.submitMessage = '';
    this.submitSuccess = false;
    this.preferredDateControl = null;
  }

  private validateRequiredFields(): boolean {
    this.clearFieldErrors();
    this.submitMessage = '';

    let isValid = true;

    if (!this.formData.name.trim()) {
      this.fieldErrors.name = 'Please enter your name';
      isValid = false;
    }

    if (!this.formData.country) {
      this.fieldErrors.country = 'Please select a country';
      isValid = false;
    }

    if (!this.formData.phone.trim()) {
      this.fieldErrors.phone = 'Please enter your phone number';
      isValid = false;
    }

    if (!this.formData.email.trim()) {
      this.fieldErrors.email = 'Please enter your email';
      isValid = false;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.formData.email)) {
        this.fieldErrors.email = 'Please enter a valid email address';
        isValid = false;
      }
    }

    const numberOfVisitorsValue = (this.formData.numberOfVisitors || '').toString().trim();
    if (!numberOfVisitorsValue) {
      this.fieldErrors.numberOfVisitors = 'Please enter number of visitors';
      isValid = false;
    } else {
      const numberOfVisitors = Number(numberOfVisitorsValue);

      if (
        Number.isNaN(numberOfVisitors) ||
        !Number.isInteger(numberOfVisitors) ||
        numberOfVisitors < 1 ||
        numberOfVisitors > 30
      ) {
        this.fieldErrors.numberOfVisitors = 'Number of visitors must be between 1 and 30';
        isValid = false;
      }
    }

    if (!this.preferredDateControl) {
      this.fieldErrors.preferredDateOfVisit = 'Please select a preferred date of visit';
      isValid = false;
    } else {
      const date = new Date(this.preferredDateControl);
      const isoDate = date.toISOString().slice(0, 10);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (date < today) {
        this.fieldErrors.preferredDateOfVisit = 'Please select today or a future date';
        isValid = false;
      }

      const day = date.getDay();
      if (day === 0) {
        this.fieldErrors.preferredDateOfVisit = 'Sundays are not available for visits';
        isValid = false;
      }

      if (this.governmentHolidays.includes(isoDate)) {
        this.fieldErrors.preferredDateOfVisit = 'Selected date falls on a government holiday';
        isValid = false;
      }
      if (isValid) {
        this.formData.preferredDateOfVisit = isoDate;
      }
    }

    if (!this.formData.timeOfVisit) {
      this.fieldErrors.timeOfVisit = 'Please select a time of visit';
      isValid = false;
    } else {
      const [hoursStr, minutesStr] = this.formData.timeOfVisit.split(':');
      const hours = Number(hoursStr);
      const minutes = Number(minutesStr);

      if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes) ||
        hours < 10 ||
        hours > 17 ||
        (hours === 17 && minutes > 0)
      ) {
        this.fieldErrors.timeOfVisit = 'Time must be between 10:00 AM and 5:00 PM';
        isValid = false;
      }
    }

    return isValid;
  }

  private clearFieldErrors(): void {
    this.fieldErrors = { ...this.initialFieldErrors };
  }

  isEmailInvalid(email: string): boolean {
    const value = (email || '').trim();
    if (!value) {
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return !emailRegex.test(value);
  }

  private computeMinVisitDate(): Date {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  }

  private resetForm(): void {
    this.formData = {
      name: '',
      country: '',
      phone: '',
      email: '',
      occupation: '',
      institution: '',
      numberOfVisitors: '',
      preferredDateOfVisit: '',
      timeOfVisit: '',
      additionalInfo: ''
    };
  }

  private async registerRequestor(): Promise<void> {
    try {
      const requestorData = {
        name: this.formData.name,
        email: this.formData.email,
        phone: this.formData.phone,
        country: this.formData.country,
        numberOfVisitors: this.formData.numberOfVisitors,
        preferredDateOfVisit: this.formData.preferredDateOfVisit,
        timeOfVisit: this.formData.timeOfVisit,
        registrationId: `TNPAGE-${Math.floor(Math.random() * 9000) + 1000}`
      };
      
      // Call the service to register the requestor
      await this.googleFormService.registerRequestor(requestorData);
      console.log('Requestor registered successfully');
    } catch (error) {
      console.error('Error registering requestor:', error);
      // Don't throw error here, as form submission was already successful
    }
  }
}
