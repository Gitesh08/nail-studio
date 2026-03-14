import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BookingPayload, Appointment } from '../models/appointment.model';

// ── Local dev mock data (used when backend at localhost:3000 is not running) ──
const MOCK_APPOINTMENTS: Appointment[] = [
    { id: 'mock-1', client_name: 'Priya Sharma', client_phone: '+91 98765 43210', service_name: 'Gel Manicure', appointment_date: '2026-03-05', appointment_time: '11:00', status: 'confirmed', additional_notes: 'Prefers nude tones', created_at: '2026-03-01' },
    { id: 'mock-2', client_name: 'Ananya Verma', client_phone: '+91 87654 32109', service_name: 'Nail Extensions', appointment_date: '2026-03-05', appointment_time: '13:00', status: 'pending', additional_notes: '', created_at: '2026-03-01' },
    { id: 'mock-3', client_name: 'Riya Patel', client_phone: '+91 76543 21098', service_name: 'Nail Art Design', appointment_date: '2026-03-06', appointment_time: '15:30', status: 'pending', additional_notes: 'Florals requested', created_at: '2026-03-01' },
    { id: 'mock-4', client_name: 'Sneha Rao', client_phone: '+91 65432 10987', service_name: 'Spa Pedicure', appointment_date: '2026-03-07', appointment_time: '10:00', status: 'completed', additional_notes: '', created_at: '2026-02-28' },
    { id: 'mock-5', client_name: 'Meera Joshi', client_phone: '+91 54321 09876', service_name: 'French Manicure', appointment_date: '2026-03-08', appointment_time: '14:00', status: 'confirmed', additional_notes: 'Classic look', created_at: '2026-03-01' },
    { id: 'mock-6', client_name: 'Kavya Reddy', client_phone: '+91 43210 98765', service_name: 'Chrome Powder', appointment_date: '2026-03-09', appointment_time: '16:30', status: 'pending', additional_notes: '', created_at: '2026-03-01' },
    { id: 'mock-7', client_name: 'Divya Nair', client_phone: '+91 32109 87654', service_name: 'Acrylic Tips', appointment_date: '2026-02-26', appointment_time: '12:00', status: 'cancelled', additional_notes: '', created_at: '2026-02-20' },
];
// ─────────────────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class BookingService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/appointments`;

    public appointments = signal<Appointment[]>([]);
    public isSubmitting = signal<boolean>(false);
    public error = signal<string | null>(null);

    /** Public POST — submit a booking from the website booking modal */
    submitBooking(payload: BookingPayload): Observable<any> {
        this.isSubmitting.set(true);
        this.error.set(null);

        return this.http.post<any>(this.apiUrl, payload).pipe(
            tap(() => this.isSubmitting.set(false)),
            catchError(err => {
                this.isSubmitting.set(false);
                this.error.set(err.error?.message || 'Failed to submit booking');
                return of(null);
            })
        );
    }

    /** Protected GET — admin appointments list.
     *  Falls back to rich mock data silently when the backend isn't running. */
    fetchAppointments() {
        this.http.get<{ appointments: Appointment[] }>(this.apiUrl).subscribe({
            next: (res) => this.appointments.set(res.appointments),
            error: () => {
                // Backend not running (local dev) — load mock data silently
                if (!environment.production) {
                    this.appointments.set(MOCK_APPOINTMENTS);
                } else {
                    this.error.set('Failed to fetch appointments');
                }
            }
        });
    }

    /** Protected PUT — update appointment status */
    updateStatus(id: string, status: 'confirmed' | 'completed' | 'cancelled') {
        // Optimistic update in dev when backend is absent
        this.appointments.update(cur =>
            cur.map(a => a.id === id ? { ...a, status } : a)
        );

        this.http.put<{ appointment: Appointment }>(`${this.apiUrl}/${id}/status`, { status }).subscribe({
            next: (res) =>
                this.appointments.update(cur =>
                    cur.map(a => a.id === id ? { ...a, status: res.appointment.status } : a)
                ),
            error: () => {
                // In dev: keep the optimistic update, don't throw
                if (environment.production) {
                    this.error.set('Failed to update status');
                }
            }
        });
    }
}
