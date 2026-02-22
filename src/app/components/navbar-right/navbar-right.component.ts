import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CreateUserComponent } from '../create-user/create-user.component';

@Component({
  selector: 'app-navbar-right',
  standalone: true,
  imports: [CommonModule, FormsModule, CreateUserComponent],
  templateUrl: './navbar-right.component.html',
  styleUrl: './navbar-right.component.scss'
})
export class NavbarRightComponent implements OnInit {
  isDark = false;
  isAuthenticated = false;
  currentUser: any = null;
  showUserMenu = false;
  dropdownTop = '0';
  dropdownRight = '0';
  showCreateUserDialog = false;
  pendingUserEmail = '';
  pendingUserPassword = '';

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit(): void {
    try {
      this.isDark = localStorage.getItem('tn-theme') === 'dark';
    } catch (e) {
      this.isDark = false;
    }

    // Subscribe to authentication state
    this.auth.isAuthenticated$.subscribe(isAuth => {
      this.isAuthenticated = isAuth;
    });

    // Subscribe to current user
    this.auth.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Subscribe to open create user dialog signal
    this.auth.openCreateUserDialog$.subscribe(shouldOpen => {
      if (shouldOpen) {
        // Get pending user data from session storage
        this.pendingUserEmail = sessionStorage.getItem('pendingUserEmail') || '';
        this.pendingUserPassword = sessionStorage.getItem('pendingUserPassword') || '';
        
        this.showCreateUserDialog = true;
        this.showUserMenu = false;
        
        // Clear pending data
        sessionStorage.removeItem('pendingUserEmail');
        sessionStorage.removeItem('pendingUserPassword');
        
        // Reset the signal
        this.auth.openCreateUserDialog$.next(false);
      }
    });

    // Listen for close user menu event from navbar
    this.getNativeElement().addEventListener('closeUserMenu', () => {
      this.showUserMenu = false;
    });
  }

  // Notify the main navbar to close any open menus/mobile panels
  private closeNavbarMenus(): void {
    try {
      window.dispatchEvent(new CustomEvent('closeNavbarMenus'));
    } catch {
      // ignore if window is not available
    }
  }

  // Get native element for event listening
  private getNativeElement() {
    return (this as any).elementRef?.nativeElement || document.querySelector('app-navbar-right') || {};
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    try {
      if (this.isDark) {
        document.documentElement.classList.add('theme-dark');
        localStorage.setItem('tn-theme', 'dark');
      } else {
        document.documentElement.classList.remove('theme-dark');
        localStorage.setItem('tn-theme', 'light');
      }
    } catch(e) { /* ignore storage errors */ }
  }

  toggleUserPanel(event: any) {
    event.stopPropagation();
    event.preventDefault();
    this.closeNavbarMenus();
    this.showUserMenu = !this.showUserMenu;
    
    // Calculate dropdown position based on button location
    if (this.showUserMenu) {
      setTimeout(() => {
        const button = event.target.closest('.login-btn');
        if (button) {
          const rect = button.getBoundingClientRect();
          this.dropdownTop = (rect.bottom + 8) + 'px';
          this.dropdownRight = (window.innerWidth - rect.right) + 'px';
        }
      }, 0);
    }
  }

  goToAdmin() {
    // If not authenticated, show login overlay instead of navigating
    if (!this.isAuthenticated) {
      this.openLogin(new MouseEvent('click'));
      return;
    }
    this.showUserMenu = false;
    this.router.navigateByUrl('/admin');
  }

  openLogin(event: MouseEvent) {
    event.stopPropagation();
    this.showUserMenu = false;
    this.auth.open();
  }

  logout() {
    this.auth.logout();
    this.showUserMenu = false;
    this.router.navigateByUrl('/');
  }

  // Close user menu when clicking outside
  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent) {
    // Check if click happened on the user menu button
    const target = event.target as HTMLElement;
    const clickedOnButton = target.closest('.login-btn.authenticated');
    const clickedInsideDropdown = target.closest('.user-dropdown');
    
    // Close if clicked on button (toggle) or outside navbar-right completely
    if (clickedOnButton) {
      // Button click is handled by toggleUserPanel, so don't close here
      return;
    }
    
    // Close dropdown if clicked outside of it
    if (!clickedInsideDropdown) {
      this.showUserMenu = false;
    }
  }

  openCreateUserDialog() {
    this.showCreateUserDialog = true;
    this.showUserMenu = false;
  }

  closeCreateUserDialog() {
    this.showCreateUserDialog = false;
  }

  onUserCreated() {
    this.showCreateUserDialog = false;
    this.showUserMenu = false;
  }

  navigateToBookingForm(): void {
    this.closeNavbarMenus();
    this.router.navigate(['/customgoogleform']);
  }
}
