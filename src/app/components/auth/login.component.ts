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
    // Mock login - comment out API call for testing
    this.isLoading = true;
    this.errorMessage = '';
    this.success = false;

    // TODO: Uncomment the actual API call when backend is ready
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

    // Mock data for testing
    // setTimeout(() => {
    //   this.isLoading = false;
    //   const mockUser = {
    //     id: 'user-' + Math.random().toString(36).substr(2, 9),
    //     email: this.userId,
    //     userId: this.userId,
    //     name: 'Test User'
    //   };
      
    //   localStorage.setItem('currentUser', JSON.stringify(mockUser));
    //   localStorage.setItem('authToken', 'mock-token-' + Date.now());
      
    //   this.toast.success('Logged in successfully!', 'Welcome Back');
    //   this.success = true;
      
    //   setTimeout(() => {
    //     this.auth.close();
    //     this.resetForm();
    //     this.router.navigateByUrl('/admin');
    //   }, 1000);
    // }, 500);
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

    // Close the login modal and pass user data to navbar for create user dialog
    this.auth.close();
    this.resetForm();
    
    // Emit the user data to be used in the navbar create user dialog
    // Store temporarily in auth service or session storage
    sessionStorage.setItem('pendingUserEmail', this.userId);
    sessionStorage.setItem('pendingUserPassword', this.passWord);
    
    // Signal the navbar to open create user dialog
    this.auth.openCreateUserDialog$.next(true);
  }

  social(provider: string) {
    // placeholder for social login
    window.open(`#social-${provider}`, '_blank');
  }
}
