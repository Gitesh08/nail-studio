import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-faq',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './faq.html',
    styleUrl: './faq.scss'
})
export class Faq {
    faqs = [
        {
            question: "Do you accept walk-ins?",
            answer: "While we do occasionally have same-day availability, we highly recommend booking an appointment in advance to guarantee your preferred time and technician, as our schedules fill up quickly."
        },
        {
            question: "What is your cancellation policy?",
            answer: "We require 24 hours' notice for all cancellations or rescheduling. Cancellations made within 24 hours may be subject to a fee."
        },
        {
            question: "Do you offer group bookings or private events?",
            answer: "Yes, we offer tailored experiences for bridal parties, corporate events, and private gatherings. Please contact us directly to coordinate your event."
        },
        {
            question: "What products do you use?",
            answer: "We exclusively use premium, non-toxic, and cruelty-free products ensuring the highest quality results without compromising the health of your natural nails."
        }
    ];
}
