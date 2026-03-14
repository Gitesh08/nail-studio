export interface Appointment {
    id?: string;
    client_name: string;
    client_phone: string;
    service_name: string;
    appointment_date: string; // YYYY-MM-DD
    appointment_time: string; // HH:MM
    additional_notes?: string;
    status?: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    created_at?: string;
}

export interface BookingPayload {
    clientName: string;
    contact: string;
    requestedService: string;
    appointmentDateTime: string; // "YYYY-MM-DD at HH:MM"
    additionalNotes?: string;
}
