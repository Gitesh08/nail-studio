import { Component, ElementRef, AfterViewInit, OnDestroy, ViewChild, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimationService } from '../../core/services/animation.service';
import { SafePipe } from '../../core/pipes/safe.pipe';

gsap.registerPlugin(ScrollTrigger);

interface Location {
    name: string;
    addressLine1: string;
    addressLine2: string;
    phone: string;
    hours: string[];
    mapUrl: string; // iframe src
}

@Component({
    selector: 'app-locations-page',
    standalone: true,
    imports: [CommonModule, SafePipe],
    templateUrl: './locations-page.html',
    styleUrl: './locations-page.scss'
})
export class LocationsPage implements AfterViewInit, OnDestroy {
    locations: Location[] = [
        {
            name: 'Downtown Flagship',
            addressLine1: '123 Luxury Ave, Suite 100',
            addressLine2: 'Metropolis, NY 10001',
            phone: '(555) 123-4567',
            hours: [
                'Mon-Fri: 9:00 AM - 8:00 PM',
                'Sat: 10:00 AM - 6:00 PM',
                'Sun: Closed'
            ],
            mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.6175406208013!2d-73.98785368459418!3d40.74844097932847!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1683935293699!5m2!1sen!2sus'
        },
        {
            name: 'Uptown Retreat',
            addressLine1: '456 Serenity Blvd',
            addressLine2: 'Metropolis, NY 10020',
            phone: '(555) 987-6543',
            hours: [
                'Tue-Sat: 10:00 AM - 7:00 PM',
                'Sun-Mon: Closed'
            ],
            mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.0620138356743!2d-73.98046128459381!3d40.76100867932649!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c258f97ce1ceb3%3A0x2da8bd287010f37!2sThe%20Museum%20of%20Modern%20Art!5e0!3m2!1sen!2sus!4v1683935327292!5m2!1sen!2sus'
        }
    ];

    private platformId = inject(PLATFORM_ID);
    private animationService = inject(AnimationService);

    ngAfterViewInit() {
        // Small delay ensures *ngFor cards are fully painted before GSAP queries them
        setTimeout(() => {
            this.animationService.runGlobalAnimation(() => {
                gsap.from('.location-card', {
                    scrollTrigger: {
                        trigger: '.locations-page__grid',
                        start: 'top 80%'
                    },
                    y: 40,
                    opacity: 0,
                    stagger: 0.2,
                    duration: 1,
                    ease: 'power2.out'
                });
            });
        }, 100);
    }

    ngOnDestroy() {
        if (isPlatformBrowser(this.platformId)) {
            ScrollTrigger.getAll().forEach((st: any) => st.kill());
        }
    }
}
