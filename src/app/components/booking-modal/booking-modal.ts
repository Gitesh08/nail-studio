import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { BookingStateService } from '../../core/services/booking-state.service';

@Component({
    selector: 'app-booking-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, DialogModule],
    templateUrl: './booking-modal.html',
    styleUrl: './booking-modal.scss'
})
export class BookingModal {
    private fb = inject(FormBuilder);
    public bookingState = inject(BookingStateService);

    bookingForm: FormGroup;
    servicesList = ['Signature Manicure', 'Spa Gel Manicure', 'Deluxe Pedicure', 'Jelly Spa Pedicure', 'Acrylic Full Set', 'Dip Powder'];

    constructor() {
        this.bookingForm = this.fb.group({
            fullName: ['', Validators.required],
            phone: ['', Validators.required],
            service: ['', Validators.required],
            date: ['', Validators.required],
            time: ['', Validators.required],
            notes: ['']
        });
    }

    onSubmit() {
        if (this.bookingForm.valid) {
            // Structure the final "Confirm Appointment" button payload inside the component logic
            // so that it perfectly maps to a future WhatsApp Automation API payload.
            const rawData = this.bookingForm.value;

            const whatsappPayload = {
                clientName: rawData.fullName,
                contact: rawData.phone,
                requestedService: rawData.service,
                appointmentDateTime: `${rawData.date} at ${rawData.time}`,
                additionalNotes: rawData.notes || 'None provided'
            };

            console.log('--- WHATSAPP API READY PAYLOAD ---');
            console.log(JSON.stringify(whatsappPayload, null, 2));
            console.log('------------------------------------');

            // Success visual feedback routing or toast would go here.
            // After submission, reset and close softly
            this.bookingForm.reset();
            this.bookingState.close();
        } else {
            // Touch all fields to trigger validation UI errors
            this.bookingForm.markAllAsTouched();
        }
    }

    close() {
        this.bookingState.close();
    }
}
