import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BookingService } from '../../../core/services/api-booking.service';

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.scss'
})
export class AdminDashboardComponent implements OnInit {
    private bookingService = inject(BookingService);

    today = signal<string>(new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

    // Pull from the shared signal store
    private all = this.bookingService.appointments;

    totalAppointments = computed(() => this.all().length);
    pendingAppointments = computed(() => this.all().filter(a => a.status === 'pending').length);
    confirmedAppointments = computed(() => this.all().filter(a => a.status === 'confirmed').length);
    completedAppointments = computed(() => this.all().filter(a => a.status === 'completed').length);

    // Most recent 6
    recentAppointments = computed(() =>
        [...this.all()]
            .sort((a, b) => new Date(b.appointment_date).getTime() - new Date(a.appointment_date).getTime())
            .slice(0, 6)
    );

    ngOnInit() {
        // Refresh to get latest data
        this.bookingService.fetchAppointments();
    }
}
