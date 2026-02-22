import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | Promise<boolean> {
    if (this.auth.isAuthenticated()) {
      // Wait for background image to load before allowing access
      this.waitForBackgroundImageLoad();
      return true;
    }

    // Redirect to home if not authenticated
    this.router.navigateByUrl('/home');
    return false;
  }

  // Wait for the background image to load
  private waitForBackgroundImageLoad(): void {
    const imageUrl = 'assets/home_landing.webp';
    const img = new Image();
    
    img.onload = () => {
      // Image loaded successfully
      console.log('Background image loaded');
    };
    
    img.onerror = () => {
      // Image failed to load
      console.warn('Background image failed to load');
    };
    
    img.src = imageUrl;
  }
}
