import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GoogleFormService } from '../services/google-form.service';
import { DatePickerModule } from 'primeng/datepicker';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dynamicgoogleform',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePickerModule],
  templateUrl: './dynamicgoogleform.html',
  styleUrl: './dynamicgoogleform.scss'
})
export class DynamicgoogleformComponent implements OnInit {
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
    additionalInfo: '',
    visitAcknowledgement: false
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
  currentStep = 1;
  readonly totalSteps = 2;
  showRedirectPopup = false;
  redirectCountdown = 3;
  private redirectIntervalId: any | null = null;

  constructor(private googleFormService: GoogleFormService, private router: Router) {}

  ngOnInit(): void {
    console.log('Dynamic Google Form Component Loaded');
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
        setTimeout(() => {
          this.startRedirectCountdown();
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
    this.currentStep = 1;
  }

  onVisitorTypeChange(type: string): void {
    this.formData.visitorType = type;

    if (type === 'Individual') {
      this.formData.numberOfVisitors = '1';
    } else if (!this.formData.numberOfVisitors || this.formData.numberOfVisitors === '1') {
      this.formData.numberOfVisitors = '';
    }
  }

  goToNextStep(): void {
    if (this.currentStep === 1) {
      const isValid = this.validateVisitorDataStep();
      if (!isValid) {
        return;
      }
      this.currentStep = 2;
    }
  }

  goToPreviousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep = this.currentStep - 1;
    }
  }

  get canProceedToStep2(): boolean {
    const name = this.formData.name.trim();
    if (!name) {
      return false;
    }

    const rawPhone = this.formData.phone.trim();
    const digitsOnly = rawPhone.replace(/\D/g, '');
    if (!rawPhone || digitsOnly.length !== 10) {
      return false;
    }
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(digitsOnly)) {
      return false;
    }

    const email = this.formData.email.trim();
    if (!email) {
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return false;
    }

    if (!this.formData.visitorType) {
      return false;
    }

    const numberOfVisitorsValue = this.formData.numberOfVisitors.trim();
    if (!numberOfVisitorsValue) {
      return false;
    }
    const numberOfVisitors = Number(numberOfVisitorsValue);
    if (
      Number.isNaN(numberOfVisitors) ||
      !Number.isInteger(numberOfVisitors) ||
      numberOfVisitors < 1 ||
      numberOfVisitors > 30
    ) {
      return false;
    }

    return true;
  }

  get canSubmitForm(): boolean {
    // Step 1 must already be valid
    if (!this.canProceedToStep2) {
      return false;
    }

    // Acknowledgement checkbox must be selected
    if (!this.formData.visitAcknowledgement) {
      return false;
    }

    // Preferred date validation (same rules as validateRequiredFields, without mutating state)
    if (!this.preferredDateControl) {
      return false;
    }

    const date = new Date(this.preferredDateControl);
    const isoDate = date.toISOString().slice(0, 10);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const minDate = new Date(today);
    minDate.setDate(minDate.getDate() + 3);

    if (date < minDate) {
      return false;
    }

    const day = date.getDay();
    if (day === 0) {
      return false;
    }

    if (this.governmentHolidays.includes(isoDate)) {
      return false;
    }

    // Time of visit validation
    if (!this.formData.timeOfVisit) {
      return false;
    }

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
      return false;
    }

    return true;
  }

  private validateVisitorDataStep(): boolean {
    this.clearFieldErrors();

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

    return isValid;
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

    if (!this.formData.visitAcknowledgement) {
      this.submitMessage = 'Please acknowledge that this is only a visit request before submitting.';
      isValid = false;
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
      additionalInfo: '',
      visitAcknowledgement: false
    };
  }

  private startRedirectCountdown(): void {
    this.showRedirectPopup = true;
    this.redirectCountdown = 3;

    if (this.redirectIntervalId) {
      clearInterval(this.redirectIntervalId);
    }

    this.redirectIntervalId = setInterval(() => {
      this.redirectCountdown--;

      if (this.redirectCountdown <= 0) {
        clearInterval(this.redirectIntervalId!);
        this.redirectIntervalId = null;
        this.router.navigate(['/home']);
      }
    }, 1000);
  }
}
