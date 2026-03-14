import { Component, HostListener, inject, Inject, PLATFORM_ID, OnInit, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BookingStateService } from '../../core/services/booking-state.service';
import { MagneticDirective } from '../../core/directives/magnetic.directive';
import { Auth } from '@angular/fire/auth';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [CommonModule, MagneticDirective, RouterModule],
    templateUrl: './navbar.html',
    styleUrl: './navbar.scss'
})
export class Navbar implements OnInit {
    isScrolled = false;
    isMobileMenuOpen = false;
    public bookingState = inject(BookingStateService);
    private auth = inject(Auth, { optional: true });

    /** True once an admin session is detected */
    isAdminLoggedIn = signal<boolean>(false);

    constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

    ngOnInit() {
        // Check localStorage token (set by both real Firebase and dev-mode dummy login)
        if (isPlatformBrowser(this.platformId)) {
            const hasToken = !!localStorage.getItem('firebase_token');
            this.isAdminLoggedIn.set(hasToken);
        }

        // Also watch Firebase auth state if available
        if (this.auth) {
            this.auth.onAuthStateChanged(user => {
                this.isAdminLoggedIn.set(!!user || !!localStorage.getItem('firebase_token'));
            });
        }
    }

    @HostListener('window:scroll', [])
    onWindowScroll() {
        if (isPlatformBrowser(this.platformId)) {
            this.isScrolled = window.scrollY > 50;
        }
    }

    toggleMobileMenu() {
        this.isMobileMenuOpen = !this.isMobileMenuOpen;
    }
}
