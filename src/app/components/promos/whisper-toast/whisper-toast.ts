import { Component, AfterViewInit, OnDestroy, inject, PLATFORM_ID, ElementRef, ViewChild } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BookingStateService } from '../../../core/services/booking-state.service';
import { SiteConfigService } from '../../../core/services/site-config.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
    selector: 'app-whisper-toast',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './whisper-toast.html',
    styleUrl: './whisper-toast.scss'
})
export class WhisperToast implements AfterViewInit, OnDestroy {
    @ViewChild('toastContainer') toastContainer!: ElementRef;

    private platformId = inject(PLATFORM_ID);
    public bookingState = inject(BookingStateService);
    public config = inject(SiteConfigService);
    private isBrowser = false;

    isDismissed = false;
    autoHideTimer: any;

    constructor() {
        this.isBrowser = isPlatformBrowser(this.platformId);
    }

    ngAfterViewInit() {
        if (!this.isBrowser) return;
        ScrollTrigger.create({
            trigger: 'body',
            start: '1500px top',
            onEnter: () => this.revealToast(),
            once: true
        });
    }

    revealToast() {
        if (this.isDismissed || !this.config.whisperToast().enabled) return;
        gsap.to(this.toastContainer.nativeElement, {
            y: 0, opacity: 1, duration: 1.2, ease: 'power4.out',
            onComplete: () => {
                this.autoHideTimer = setTimeout(() => this.dismiss(), 10000);
            }
        });
    }

    dismiss() {
        this.isDismissed = true;
        if (this.autoHideTimer) clearTimeout(this.autoHideTimer);
        if (this.isBrowser && this.toastContainer) {
            gsap.to(this.toastContainer.nativeElement, {
                y: 100, opacity: 0, duration: 0.6, ease: 'power2.in',
                onComplete: () => { this.toastContainer.nativeElement.style.display = 'none'; }
            });
        }
    }

    ngOnDestroy() {
        if (this.autoHideTimer) clearTimeout(this.autoHideTimer);
    }
}
