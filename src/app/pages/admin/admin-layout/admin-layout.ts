import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { Auth, signOut } from '@angular/fire/auth';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { BookingService } from '../../../core/services/api-booking.service';
import { filter } from 'rxjs/operators';

@Component({
    selector: 'app-admin-layout',
    standalone: true,
    imports: [CommonModule, RouterModule, ToastModule],
    providers: [MessageService],
    templateUrl: './admin-layout.html',
    styleUrl: './admin-layout.scss'
})
export class AdminLayoutComponent implements OnInit {
    private auth = inject(Auth, { optional: true });
    private router = inject(Router);
    private messageService = inject(MessageService);
    private bookingService = inject(BookingService);

    userEmail = signal<string>('admin@vnailed.com');
    sidebarCollapsed = signal<boolean>(false);
    currentPageTitle = signal<string>('Dashboard');

    userInitial = computed(() => {
        const email = this.userEmail();
        return email ? email.charAt(0).toUpperCase() : 'A';
    });

    // Count pending appointments for the nav badge
    pendingCount = computed(() =>
        this.bookingService.appointments().filter(a => a.status === 'pending').length
    );

    private pageTitleMap: Record<string, string> = {
        '/admin/dashboard': 'Dashboard',
        '/admin/appointments': 'Appointments',
        '/admin/content': 'Media & Content',
    };

    ngOnInit() {
        // Resolve real email if Firebase is available
        if (this.auth?.currentUser) {
            this.userEmail.set(this.auth.currentUser.email || 'Admin');
        } else if (this.auth) {
            this.auth.onAuthStateChanged(user => {
                if (user) this.userEmail.set(user.email || 'Admin');
            });
        }

        // Track current page for breadcrumb
        this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
            const title = this.pageTitleMap[e.urlAfterRedirects] || 'Admin';
            this.currentPageTitle.set(title);
        });

        // Set initial title
        const initial = this.pageTitleMap[this.router.url] || 'Dashboard';
        this.currentPageTitle.set(initial);

        // Pre-fetch appointments for the badge indicator
        this.bookingService.fetchAppointments();
    }

    toggleSidebar() {
        this.sidebarCollapsed.update(v => !v);
    }

    /** Close the sidebar when a nav link is clicked on mobile */
    closeSidebarOnMobile() {
        if (window.innerWidth < 768) {
            this.sidebarCollapsed.set(true);
        }
    }

    async resetPassword() {
        const email = this.userEmail();

        // ── PRODUCTION: uncomment when real Firebase auth is configured ──
        // if (this.auth && email) {
        //     const { sendPasswordResetEmail } = await import('@angular/fire/auth');
        //     try {
        //         await sendPasswordResetEmail(this.auth, email);
        //         this.messageService.add({ severity: 'success', summary: 'Reset Sent', detail: `Password reset link sent to ${email}.` });
        //     } catch (err: any) {
        //         this.messageService.add({ severity: 'error', summary: 'Reset Failed', detail: err.message });
        //     }
        // } else {
        //     this.messageService.add({ severity: 'warn', summary: 'No User', detail: 'No authenticated user found.' });
        // }

        // LOCAL DEV: dummy confirmation
        this.messageService.add({ severity: 'info', summary: 'Reset Password', detail: 'Firebase Auth is bypassed locally. Connect real Firebase to enable.' });
    }

    async onLogout() {
        localStorage.removeItem('firebase_token');

        if (this.auth) {
            try {
                await signOut(this.auth);
            } catch (_) { /* already gone */ }
        }

        this.messageService.add({ severity: 'info', summary: 'Logged Out', detail: 'Session ended. See you soon!' });
        setTimeout(() => this.router.navigate(['/login']), 800);
    }
}
