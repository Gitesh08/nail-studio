import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { BookingService } from '../../../core/services/api-booking.service';
import { Appointment } from '../../../core/models/appointment.model';

@Component({
    selector: 'app-appointments',
    standalone: true,
    imports: [CommonModule, FormsModule, ToastModule],
    providers: [MessageService],
    templateUrl: './appointments.html',
    styleUrl: './appointments.scss'
})
export class AppointmentsComponent implements OnInit {
    public bookingService = inject(BookingService);
    private messageService = inject(MessageService);

    appointments = this.bookingService.appointments;

    // Search
    searchQuery = '';

    // Filtered list (client name, service, or phone contains the query)
    filteredAppointments = computed(() => {
        const q = this.searchQuery.trim().toLowerCase();
        if (!q) return this.appointments();
        return this.appointments().filter(a =>
            a.client_name?.toLowerCase().includes(q) ||
            a.service_name?.toLowerCase().includes(q) ||
            a.client_phone?.toLowerCase().includes(q)
        );
    });

    // Summary counts
    totalCount = computed(() => this.appointments().length);
    pendingCount = computed(() => this.appointments().filter(a => a.status === 'pending').length);
    confirmedCount = computed(() => this.appointments().filter(a => a.status === 'confirmed').length);
    completedCount = computed(() => this.appointments().filter(a => a.status === 'completed').length);

    ngOnInit() {
        this.bookingService.fetchAppointments();
    }

    /** Get 1–2 initials from a full name */
    getInitials(name: string): string {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }

    /**
     * Format HH:MM (24-hr from the time input) → 10:00 AM / 2:30 PM
     */
    formatTime(t: string): string {
        if (!t) return '—';
        const [hStr, mStr] = t.split(':');
        let h = parseInt(hStr, 10);
        const m = mStr ?? '00';
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        return `${h}:${m} ${ampm}`;
    }

    /** Change status and optionally notify the backend */
    onStatusChange(appointment: Appointment, newStatus: string) {
        if (!appointment.id) return;
        this.bookingService.updateStatus(appointment.id, newStatus as any);
        this.messageService.add({
            severity: 'success',
            summary: 'Status Updated',
            detail: `${appointment.client_name} → ${newStatus.toUpperCase()}`
        });
    }
}
