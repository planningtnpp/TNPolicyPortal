import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavItem, DropdownCard, NAVBAR_ITEMS } from './navbar.model';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NavbarRightComponent } from '../navbar-right/navbar-right.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, NavbarRightComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit {
  hoveredDropdown: string | null = null;
  navItems: NavItem[] = NAVBAR_ITEMS;
  isMobileMenuOpen = false;
  mobileDropdownOpen: string | null = null;

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit(): void {
    // Initialization is now handled by NavbarRightComponent
  }

  onMobileNavClick(item: NavItem) {
  // If no dropdown → treat as navigation
  if (!item.hasDropdown) {
    if (item.label === 'Home') {
      this.router.navigateByUrl('/');
    } 
    else if (item.label === 'About Us') {
      this.router.navigateByUrl('/about-us');
    }

    this.isMobileMenuOpen = false;
    return;
  }

  // If dropdown → toggle accordion
  this.mobileDropdownOpen =
    this.mobileDropdownOpen === item.label ? null : item.label;
}

  // Navigate to home on logo/title click
  navigateToHome() {
    this.router.navigate(['/home']);
    this.isMobileMenuOpen = false;
  }

  // 🔵 Toggle dropdown when clicked
  toggleDropdown(label: string, event: MouseEvent) {
    event.stopPropagation(); // prevent auto-close
    
    // Close user menu when navbar dropdown is opened
    const navbarRight = document.querySelector('app-navbar-right');
    if (navbarRight) {
      // Dispatch custom event to close user menu
      const closeMenuEvent = new CustomEvent('closeUserMenu');
      navbarRight.dispatchEvent(closeMenuEvent);
    }
    
    // If the item has no dropdown, treat click as navigation
    const itemLabel = (label || '').toLowerCase();
    if (label === 'Home') {
      this.router.navigateByUrl('/');
      this.hoveredDropdown = null;
      this.mobileDropdownOpen = null;
      this.isMobileMenuOpen = false;
      return;
    }

    if (label === 'About Us') {
      this.router.navigateByUrl('/about-us');
      this.hoveredDropdown = null;
      this.isMobileMenuOpen = false;
      return;
    }

    if (label === 'console') {
      if (!this.auth.isAuthenticated) {
        this.auth.open();
        return;
      }
      this.router.navigateByUrl('/admin');
      this.hoveredDropdown = null;
      this.mobileDropdownOpen = null;
      this.isMobileMenuOpen = false;
      return;
    }

    if (label === 'dashboard') {
      this.router.navigateByUrl('/analytics');
      this.hoveredDropdown = null;
      this.mobileDropdownOpen = null;
      this.isMobileMenuOpen = false;
      return;
    }

    this.hoveredDropdown =
      this.hoveredDropdown === label ? null : label;
  }

  // Method to toggle mobile menu
  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    if (!this.isMobileMenuOpen) {
      this.mobileDropdownOpen = null;
    }
  }

  // 🔍 Identify card panel
  isCardPanel(items: DropdownCard[] | string[] | undefined): items is DropdownCard[] {
    return items !== undefined &&
           Array.isArray(items) &&
           items.length > 0 &&
           typeof items[0] === 'object';
  }

  // 🔍 Identify list panel
  isListPanel(items: DropdownCard[] | string[] | undefined): items is string[] {
    return items !== undefined &&
           Array.isArray(items) &&
           items.length > 0 &&
           typeof items[0] === 'string';
  }

  // when a list-panel item (e.g. a state name) is clicked
  onListItemClick(parentLabel: string, value: string, event: MouseEvent): void {
    event.stopPropagation();

    // TODO: add navigation logic here if required, based on parentLabel/value

    // Close all menus/dropdowns after any list item click
    this.hoveredDropdown = null;
    this.mobileDropdownOpen = null;
    this.isMobileMenuOpen = false;
  }

  // when a panel card is clicked (e.g. Best Practices or a Sector), navigate appropriately
  onPanelCardClick(p: DropdownCard, parentLabel?: string) {
    const title = (p?.title || '').toLowerCase();
    const sourceLabel = (parentLabel || this.hoveredDropdown || '').toLowerCase();

    // Sectors panel (desktop or mobile)
    if (sourceLabel === 'sectors') {
      const sectorName = encodeURIComponent(p.title);
      this.router.navigate(['/sector', sectorName]);
      this.hoveredDropdown = null;
      this.mobileDropdownOpen = null;
      this.isMobileMenuOpen = false;
      return;
    }

    // Resources panel - handle NITI for States and NDAP
    if (sourceLabel === 'resources') {
      if (title.includes('niti')) {
        window.open('https://www.nitiforstates.gov.in/', '_blank');
        this.hoveredDropdown = null;
        this.mobileDropdownOpen = null;
        this.isMobileMenuOpen = false;
        return;
      }
      if (title.includes('ndap')) {
        window.open('https://ndap.niti.gov.in/', '_blank');
        this.hoveredDropdown = null;
        this.mobileDropdownOpen = null;
        this.isMobileMenuOpen = false;
        return;
      }
    }

    if (title.includes('best practice') || title.includes('best practices')) {
      this.router.navigateByUrl('/best-practices');
    } else if (title.includes('policy')) {
      this.router.navigateByUrl('/policies');
    } else if (title.includes('data')) {
      this.router.navigateByUrl('/data');
    } else if (title.includes('dashboards')) {
      this.router.navigateByUrl('/dashboard');
      this.hoveredDropdown = null;
      return;
    }
    // close dropdown after selection
    this.hoveredDropdown = null;
    this.mobileDropdownOpen = null;
    this.isMobileMenuOpen = false;
  }

  // 🔥 Close dropdown when user clicks outside navbar dropdown
  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent) {
    const target = event.target as HTMLElement;

    const clickedInsideNavbar = target.closest('.navbar');
    const clickedInsideDropdown = target.closest('.dropdown-content');

    if (!clickedInsideNavbar && !clickedInsideDropdown) {
      this.hoveredDropdown = null;
    }
  }

  // Close all navbar menus when notified from sibling components (e.g., navbar-right)
  @HostListener('window:closeNavbarMenus')
  onCloseNavbarMenus() {
    this.hoveredDropdown = null;
    this.mobileDropdownOpen = null;
    this.isMobileMenuOpen = false;
  }
}



