import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-create-user',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-user.component.html',
  styleUrl: './create-user.component.scss'
})
export class CreateUserComponent implements OnChanges {
  @Input() showDialog = false;
  @Input() pendingEmail = '';
  @Input() pendingPassword = '';
  @Output() closeDialog = new EventEmitter<void>();
  @Output() userCreated = new EventEmitter<void>();

  newUserEmail = '';
  newUserPassword = '';
  newUserConfirmPassword = '';
  emailError = '';
  passwordError = '';
  confirmPasswordError = '';
  isLoading = false;
  
  // Track field states
  emailTouched = false;
  emailDirty = false;
  passwordTouched = false;
  passwordDirty = false;
  confirmPasswordTouched = false;
  confirmPasswordDirty = false;

  constructor(
    private auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['showDialog'] && changes['showDialog'].currentValue && !changes['showDialog'].previousValue) {
      // Dialog just opened, populate with pending data
      if (this.pendingEmail) {
        this.newUserEmail = this.pendingEmail;
        this.emailTouched = true;
      }
      if (this.pendingPassword) {
        this.newUserPassword = this.pendingPassword;
        this.newUserConfirmPassword = this.pendingPassword;
        this.passwordTouched = true;
        this.confirmPasswordTouched = true;
      }
    } else if (changes['showDialog'] && !changes['showDialog'].currentValue && changes['showDialog'].previousValue) {
      // Dialog just closed, reset form
      this.resetForm();
    }
  }

  close() {
    this.closeDialog.emit();
  }

  clearValidationErrors() {
    this.emailError = '';
    this.passwordError = '';
    this.confirmPasswordError = '';
  }

  resetFieldStates() {
    this.emailTouched = false;
    this.emailDirty = false;
    this.passwordTouched = false;
    this.passwordDirty = false;
    this.confirmPasswordTouched = false;
    this.confirmPasswordDirty = false;
  }

  onEmailBlur() {
    this.emailTouched = true;
    this.validateEmail();
  }

  onEmailInput() {
    this.emailDirty = true;
    if (this.emailTouched) {
      this.validateEmail();
    }
  }

  validateEmail() {
    if (!this.newUserEmail.trim()) {
      this.emailError = 'Email is required';
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.newUserEmail)) {
      this.emailError = 'Please enter a valid email address';
      return false;
    }

    this.emailError = '';
    return true;
  }

  shouldShowEmailError(): boolean {
    return (this.emailTouched || this.emailDirty) && this.emailError !== '';
  }

  onPasswordBlur() {
    this.passwordTouched = true;
    this.validatePassword();
  }

  onPasswordInput() {
    this.passwordDirty = true;
    if (this.passwordTouched) {
      this.validatePassword();
    }
  }

  validatePassword() {
    if (!this.newUserPassword.trim()) {
      this.passwordError = 'Password is required';
      return false;
    }

    if (this.newUserPassword.length < 8) {
      this.passwordError = 'Password must be at least 8 characters';
      return false;
    }

    if (!/[A-Z]/.test(this.newUserPassword)) {
      this.passwordError = 'Password must contain at least one uppercase letter';
      return false;
    }

    if (!/[a-z]/.test(this.newUserPassword)) {
      this.passwordError = 'Password must contain at least one lowercase letter';
      return false;
    }

    if (!/[0-9]/.test(this.newUserPassword)) {
      this.passwordError = 'Password must contain at least one number';
      return false;
    }

    this.passwordError = '';
    return true;
  }

  shouldShowPasswordError(): boolean {
    return (this.passwordTouched || this.passwordDirty) && this.passwordError !== '';
  }

  onConfirmPasswordBlur() {
    this.confirmPasswordTouched = true;
    this.validateConfirmPassword();
  }

  onConfirmPasswordInput() {
    this.confirmPasswordDirty = true;
    if (this.confirmPasswordTouched) {
      this.validateConfirmPassword();
    }
  }

  validateConfirmPassword() {
    if (!this.newUserConfirmPassword.trim()) {
      this.confirmPasswordError = 'Please confirm your password';
      return false;
    }

    if (this.newUserPassword !== this.newUserConfirmPassword) {
      this.confirmPasswordError = 'Passwords do not match';
      return false;
    }

    this.confirmPasswordError = '';
    return true;
  }

  shouldShowConfirmPasswordError(): boolean {
    return (this.confirmPasswordTouched || this.confirmPasswordDirty) && this.confirmPasswordError !== '';
  }

  isCreateUserFormValid(): boolean {
    return (
      this.validateEmail() &&
      this.validatePassword() &&
      this.validateConfirmPassword()
    );
  }

  submitCreateUser() {
    if (!this.isCreateUserFormValid()) {
      this.toast.error('Please fill all fields correctly and ensure passwords match', 'Validation Error');
      return;
    }

    this.isLoading = true;

    // Call auth service to create user
    this.auth.createUser(this.newUserEmail, this.newUserPassword).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.toast.success('Successfully User created');
        this.userCreated.emit();
        this.resetForm();
        this.closeDialog.emit();
      },
      error: (error) => {
        this.isLoading = false;
        this.toast.error('User creation failed', 'Creation Error');
      }
    });
  }

  resetForm() {
    this.newUserEmail = '';
    this.newUserPassword = '';
    this.newUserConfirmPassword = '';
    this.clearValidationErrors();
    this.resetFieldStates();
  }
}
