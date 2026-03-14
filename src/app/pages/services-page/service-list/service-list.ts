import { Component, Input, OnInit, inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimationService } from '../../../core/services/animation.service';

gsap.registerPlugin(ScrollTrigger);

export interface ServiceItem {
    id: string;
    category: string;
    name: string;
    description: string;
    duration: string;
    price: string;
}

@Component({
    selector: 'app-service-list',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './service-list.html',
    styleUrl: './service-list.scss'
})
export class ServiceList implements OnInit, OnDestroy {
    @Input() services: ServiceItem[] = [];

    private platformId = inject(PLATFORM_ID);
    private animationService = inject(AnimationService);
    private scrollTriggers: ScrollTrigger[] = [];

    ngOnInit() {
        // We defer the animation to ensure the DOM has caught up with the @Input signal changes
        setTimeout(() => {
            this.initBatchAnimations();
        }, 100);
    }

    ngOnDestroy() {
        if (isPlatformBrowser(this.platformId)) {
            this.scrollTriggers.forEach(st => st.kill());
        }
    }

    initBatchAnimations() {
        this.animationService.runGlobalAnimation(() => {
            // Use ScrollTrigger.batch for elegant, staggered entry as rows enter viewport
            const triggers = ScrollTrigger.batch('.service-row', {
                onEnter: (elements) => {
                    gsap.fromTo(elements,
                        { y: 50, opacity: 0 },
                        { y: 0, opacity: 1, stagger: 0.15, duration: 0.8, ease: 'power2.out', overwrite: true }
                    );
                },
                once: true // Animate only once per row
            });
            this.scrollTriggers = triggers;
        });
    }
}
