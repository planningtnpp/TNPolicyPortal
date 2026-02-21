import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GoogleFormService } from '../services/google-form.service';
import { DatePickerModule } from 'primeng/datepicker';

@Component({
  selector: 'app-customgoogleform',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePickerModule],
  templateUrl: './customgoogleform.html',
  styleUrl: './customgoogleform.scss'
})
export class CustomgoogleformComponent implements OnInit {
  private readonly initialFieldErrors = {
    name: '',
    phone: '',
    email: '',
    visitorType: '',
    numberOfVisitors: '',
    entity: '',
    preferredDateOfVisit: '',
    timeOfVisit: ''
  } as const;

  formData = {
    name: '',
    phone: '',
    email: '',
    visitorType: '',
    institution: '',
    numberOfVisitors: '',
    entity: '',
    nodalPerson: '',
    preferredDateOfVisit: '',
    timeOfVisit: '',
    additionalInfo: ''
  };
  isSubmitting = false;
  submitMessage = '';
  submitSuccess = false;

  fieldErrors: {
    name: string;
    phone: string;
    email: string;
    visitorType: string;
    numberOfVisitors: string;
    entity: string;
    preferredDateOfVisit: string;
    timeOfVisit: string;
  } = { ...this.initialFieldErrors };

  preferredDateControl: Date | null = null;
  minVisitDate: Date = new Date();
  private readonly governmentHolidays: string[] = [];
  holidayDates: Date[] = [];

  constructor(private googleFormService: GoogleFormService) {}

  ngOnInit(): void {
    console.log('Custom Google Form Component Loaded');
    this.minVisitDate = this.computeMinVisitDate();
    this.holidayDates = this.governmentHolidays.map(d => new Date(d));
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
        this.resetForm();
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

  onVisitorTypeChange(type: string): void {
    this.formData.visitorType = type;

    if (type === 'Individual') {
      this.formData.numberOfVisitors = '1';
    } else if (!this.formData.numberOfVisitors || this.formData.numberOfVisitors === '1') {
      this.formData.numberOfVisitors = '';
    }
  }

  private validateRequiredFields(): boolean {
    this.clearFieldErrors();
    this.submitMessage = '';

    let isValid = true;

    if (!this.formData.name.trim()) {
      this.fieldErrors.name = 'Please enter your name';
      isValid = false;
    }

    if (!this.formData.phone.trim()) {
      this.fieldErrors.phone = 'Please enter your phone number';
      isValid = false;
    } else {
      const rawPhone = this.formData.phone.trim();
      const digitsOnly = rawPhone.replace(/\D/g, '');

      if (digitsOnly.length !== 10) {
        this.fieldErrors.phone = 'Phone number must be exactly 10 digits';
        isValid = false;
      } else {
        // Indian mobile numbers: exactly 10 digits starting with 6-9
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!phoneRegex.test(digitsOnly)) {
          this.fieldErrors.phone = 'Please enter a valid 10-digit Indian phone number';
          isValid = false;
        }
      }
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

    if (!this.formData.visitorType) {
      this.fieldErrors.visitorType = 'Please select type of visitor';
      isValid = false;
    }

    const numberOfVisitorsValue = this.formData.numberOfVisitors.trim();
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

    if (!this.formData.entity) {
      this.fieldErrors.entity = 'Please select entity type';
      isValid = false;
    }

    if (!this.preferredDateControl) {
      this.fieldErrors.preferredDateOfVisit = 'Please select a preferred date of visit';
      isValid = false;
    } else {
      const date = new Date(this.preferredDateControl);
      const isoDate = date.toISOString().slice(0, 10);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const minDate = new Date(today);
      minDate.setDate(minDate.getDate() + 3);

      if (date < minDate) {
        this.fieldErrors.preferredDateOfVisit = 'Bookings must be at least 3 days in advance';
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

  isPhoneLengthInvalid(phone: string): boolean {
    const digitsOnly = (phone || '').replace(/\D/g, '');
    return digitsOnly.length > 0 && digitsOnly.length !== 10;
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

    const date = new Date(today);
    date.setDate(date.getDate() + 3);

    while (true) {
      const iso = date.toISOString().slice(0, 10);
      const day = date.getDay();

      if (day !== 0 && !this.governmentHolidays.includes(iso)) {
        return date;
      }

      date.setDate(date.getDate() + 1);
    }
  }

  private resetForm(): void {
    this.formData = {
      name: '',
      phone: '',
      email: '',
      visitorType: '',
      institution: '',
      numberOfVisitors: '',
      entity: '',
      nodalPerson: '',
      preferredDateOfVisit: '',
      timeOfVisit: '',
      additionalInfo: ''
    };
  }
}
