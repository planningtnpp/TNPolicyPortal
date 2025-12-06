import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  show = false;
  isSignIn = true; // Track which tab is active

  // form models
  userId = '';
  passWord = '';
  confirmPassword = '';
  name = '';

  isLoading = false;
  errorMessage = '';
  success = false;

  constructor(
    private auth: AuthService, 
    private toast: ToastService,
    private router: Router
  ) {
    this.auth.show$.subscribe(v => this.show = v);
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
    this.userId = '';
    this.passWord = '';
    this.confirmPassword = '';
    this.name = '';
  }

  submit() {
    console.log('Submit called - isSignIn:', this.isSignIn);
    if (this.isSignIn) {
      this.submitSignIn();
    } else {
      this.submitCreateUser();
    }
  }

  submitSignIn() {
    console.log('submitSignIn called with userId:', this.userId);
    // Validate form
    if (!this.userId || !this.passWord) {
      this.errorMessage = 'Please enter email and password';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.success = false;

    console.log('Calling auth.login...');
    this.auth.login(this.userId, this.passWord).subscribe({
      next: (httpResponse) => {
        console.log('Login response:', httpResponse);
        this.isLoading = false;
        // Check for HTTP 200 status
        if (httpResponse.status === 200 && httpResponse.body?.status) {
          this.toast.success('Logged in successfully!', 'Welcome Back');
          this.success = true;
          setTimeout(() => {
            this.auth.close();
            this.resetForm();
            this.router.navigateByUrl('/admin');
          }, 1000);
        } else {
          this.errorMessage = httpResponse.body?.message || 'Login failed';
        }
      },
      error: (error) => {
        console.error('Login error:', error);
        this.isLoading = false;
        this.toast.error('An error occurred during login. Please try again.', 'Login Failed');
        this.errorMessage = error.error?.message || 'An error occurred during login. Please try again.';
      }
    });
  }

  submitCreateUser() {
    // Validate form
    if (!this.userId || !this.passWord || !this.confirmPassword) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    if (this.passWord !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    if (this.passWord.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.success = false;

    this.auth.createUser(this.userId, this.passWord).subscribe({
      next: (httpResponse) => {
        this.isLoading = false;
        // Check for HTTP 200 status
        if (httpResponse.status === 200 && httpResponse.body?.status) {
          this.show = false;
          this.toast.success('User created successfully! Redirecting to dashboard...', 'Account Created');
          this.success = true;
          setTimeout(() => {
            this.auth.close();
            this.resetForm();
            this.router.navigateByUrl('/admin');
          }, 1500);
        } else {
          this.errorMessage = httpResponse.body?.message || 'Failed to create user';
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Create user error:', error);
        this.toast.error('An error occurred while creating the user. Please try again.', 'Creation Failed');
        this.errorMessage = error.error?.message || 'An error occurred while creating the user. Please try again.';
      }
    });
  }

  social(provider: string) {
    // placeholder for social login
    window.open(`#social-${provider}`, '_blank');
  }
}
