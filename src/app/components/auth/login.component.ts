import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  show = false;
  isSignIn = true;

  loginForm!: FormGroup;
  otpForm!: FormGroup;
  
  isLoading = false;
  errorMessage = '';
  success = false;
  
  // OTP flow state
  isOtpSent = false;
  userEmail = '';
  
  // Timer state
  otpTimeRemaining: number = 0;
  isOtpExpired: boolean = false;
  timerSubscription?: Subscription;
  
  // JWT Token
  Jwttoken: string = '';
  
  private readonly OTP_TIMEOUT = 120; // 2 minutes in seconds

  constructor(
    private fb: FormBuilder,
    private auth: AuthService, 
    private toast: ToastService,
    private router: Router
  ) {
    this.auth.show$.subscribe(v => this.show = v);
  }

  ngOnInit() {
    this.initializeForm();
  }

  initializeForm() {
    this.loginForm = this.fb.group({
      userId: ['', [Validators.required, Validators.email]]
    });
    
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  close() { 
    this.auth.close();
    this.errorMessage = '';
    this.success = false;
    this.resetForm();
  }

  switchTab(isSignIn: boolean) {
    this.isSignIn = isSignIn;
    this.errorMessage = '';
    this.success = false;
    this.resetForm();
  }

  resetForm() {
    this.loginForm.reset();
    this.otpForm.reset();
    this.isOtpSent = false;
    this.userEmail = '';
  }

  goBackToEmail() {
    this.isOtpSent = false;
    this.userEmail = '';
    this.otpForm.reset();
    this.errorMessage = '';
    this.stopTimer();
  }

  startTimer() {
    this.otpTimeRemaining = this.OTP_TIMEOUT;
    this.isOtpExpired = false;
    
    this.timerSubscription = interval(1000).subscribe(() => {
      this.otpTimeRemaining--;
      
      if (this.otpTimeRemaining <= 0) {
        this.isOtpExpired = true;
        this.stopTimer();
      }
    });
  }

  stopTimer() {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }

  getFormattedTime(): string {
    const minutes = Math.floor(this.otpTimeRemaining / 60);
    const seconds = this.otpTimeRemaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  addValidator(fieldName: string, validator: any) {
    const control = this.loginForm.get(fieldName);
    if (control) {
      const currentValidators = control.validator ? [control.validator] : [];
      control.setValidators([...currentValidators, validator]);
      control.updateValueAndValidity();
    }
  }

  removeValidator(fieldName: string) {
    const control = this.loginForm.get(fieldName);
    if (control) {
      control.clearValidators();
      control.updateValueAndValidity();
    }
  }

  getControl(fieldName: string): AbstractControl | null {
    return this.loginForm.get(fieldName);
  }

  /**
   * Handle OTP input - only allow numbers
   * @param event Input event
   */
  onOtpInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    // Remove any non-numeric characters
    input.value = input.value.replace(/[^0-9]/g, '');
    // Update form control value
    this.otpForm.get('otp')?.setValue(input.value);
  }

  /**
   * Handle OTP paste - filter out non-numeric characters
   * @param event Paste event
   */
  onOtpPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pastedText = event.clipboardData?.getData('text') || '';
    // Extract only numeric characters
    const numericOnly = pastedText.replace(/[^0-9]/g, '').substring(0, 6);
    // Update form control and input
    this.otpForm.get('otp')?.setValue(numericOnly);
  }

  submit() {
    if (!this.loginForm.valid) {
      this.errorMessage = 'Please enter a valid email';
      return;
    }
    this.submitSignIn();
  }

  submitSignIn() {
    if (!this.loginForm.valid) {
      this.errorMessage = 'Please enter a valid email';
      return;
    }

    const { userId } = this.loginForm.value;
    this.userEmail = userId;
    this.isLoading = true;
    this.errorMessage = '';

    console.log('Calling verifyUser API with email:', userId);
    this.auth.login(userId).subscribe({
      next: (httpResponse) => {
        console.log('Login response:', httpResponse);
        this.isLoading = false;
        const response = httpResponse.body;
        
        if (httpResponse.status === 200 && response?.status === 'SUCCESS') {
          this.toast.success(response.message || 'OTP sent successfully!', 'Success');
          this.isOtpSent = true;
          this.startTimer();
        } else {
          this.errorMessage = response?.message || 'Failed to send OTP';
        }
      },
      error: (error) => {
        console.error('Login error:', error);
        this.isLoading = false;
        this.toast.error('An error occurred. Please try again.', 'Error');
        this.errorMessage = error.error?.message || 'An error occurred during verification. Please try again.';
      }
    });
  }

  submitOtp() {
    if (!this.otpForm.valid) {
      this.errorMessage = 'Please enter a valid OTP';
      return;
    }

    const { otp } = this.otpForm.value;
    this.isLoading = true;
    this.errorMessage = '';

    console.log('Verifying OTP for email:', this.userEmail);
    
    // Call the OTP verification API with encrypted OTP (async/await)
    this.auth.verifyOTP(this.userEmail, otp).then((httpResponse) => {
      console.log('OTP verification response:', httpResponse);
      this.isLoading = false;
      const response = httpResponse.body;
      
      if (response?.message === 'OTP verified successfully') {
        // Extract JWT token from response body
        this.Jwttoken = response.token || '';
        console.log('JWT Token from response:', this.Jwttoken ? 'Token retrieved' : 'No token in response');
        
        const userObject = {
          email: this.userEmail,
          id: this.userEmail,
          userId: this.userEmail,
          isPrimaryAdmin: response.isPrimaryAdmin || false
        };
        
        // Use token from response body
        this.success = true;
        this.auth.setUserAuthenticated(userObject, this.Jwttoken);
        this.stopTimer();
        
        setTimeout(() => {
          this.auth.close();
        this.toast.success('Logged in successfully!', 'Welcome Back');
          this.resetForm();
          this.router.navigateByUrl('/admin');
        }, 1000);
      } else {
        this.errorMessage = response?.message || 'OTP verification failed. Please try again.';
      }
    }).catch((error) => {
      console.error('OTP verification error:', error);
      this.isLoading = false;
      this.toast.error('Failed to verify OTP. Please try again.', 'Error');
      this.errorMessage = error.error?.message || 'OTP verification failed. Please try again.';
    });
  }

  resendOtp() {
    this.isLoading = true;
    this.errorMessage = '';
    this.otpForm.reset();

    console.log('Resending OTP to:', this.userEmail);
    this.auth.login(this.userEmail).subscribe({
      next: (httpResponse) => {
        this.isLoading = false;
        const response = httpResponse.body;
        
        if (httpResponse.status === 200 && response?.status === 'SUCCESS') {
          this.toast.success('OTP resent successfully!', 'Success');
          this.startTimer();
        } else {
          this.errorMessage = response?.message || 'Failed to resend OTP';
        }
      },
      error: (error) => {
        console.error('Resend OTP error:', error);
        this.isLoading = false;
        this.toast.error('Failed to resend OTP. Please try again.', 'Error');
        this.errorMessage = error.error?.message || 'Failed to resend OTP. Please try again.';
      }
    });
  }

  social(provider: string) {
    // placeholder for social login
    window.open(`#social-${provider}`, '_blank');
  }
}
