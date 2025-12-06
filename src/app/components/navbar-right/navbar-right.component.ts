import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar-right',
  standalone: true,
  imports: [CommonModule],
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
    // Check if click happened inside navbar-right completely
    const target = event.target as HTMLElement;
    const clickedInsideNavbarRight = target.closest('.navbar-right');
    
    // Only close if clicked completely outside the navbar-right
    if (!clickedInsideNavbarRight) {
      this.showUserMenu = false;
    }
  }
}
