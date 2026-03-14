import { Component, ElementRef, Input, OnInit, OnDestroy, ViewChild, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AnimationService } from '../../core/services/animation.service';
import { BookingStateService } from '../../core/services/booking-state.service';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticDirective } from '../../core/directives/magnetic.directive';

gsap.registerPlugin(ScrollTrigger);

@Component({
    selector: 'app-split-promo',
    standalone: true,
    imports: [CommonModule, MagneticDirective],
    templateUrl: './split-promo.html',
    styleUrl: './split-promo.scss'
})
export class SplitPromo implements OnInit, OnDestroy {
    @Input() title: string = '';
    @Input() description: string = '';
    @Input() buttonText: string = '';
    @Input() imageSrc: string = '';
    @Input() imageAlt: string = 'Promo Image';
    @Input() reverseLayout: boolean = false; // To alternate image left/right

    @ViewChild('promoContainer', { static: true }) promoContainer!: ElementRef;
    @ViewChild('parallaxImg', { static: true }) parallaxImg!: ElementRef;

    private animationService = inject(AnimationService);
    public bookingState = inject(BookingStateService);
    private platformId = inject(PLATFORM_ID);
    private scrollTriggers: ScrollTrigger[] = [];

    ngOnInit() {
        this.animationService.runGlobalAnimation(() => {
            const container = this.promoContainer.nativeElement;
            const textElements = container.querySelectorAll('.stagger-reveal');
            const img = this.parallaxImg.nativeElement;

            // Set initial hidden state via GSAP (not CSS) so elements always show if JS fails
            gsap.set(textElements, { opacity: 0, y: 40 });

            // Text Stagger Reveal
            const textTween = gsap.to(textElements, {
                scrollTrigger: {
                    trigger: container,
                    start: 'top 85%',
                },
                y: 0,
                opacity: 1,
                stagger: 0.2,
                duration: 1,
                ease: 'power3.out'
            });

            // Masked Window Parallax
            const imgTween = gsap.fromTo(img,
                { yPercent: -15 },
                {
                    yPercent: 15,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: container,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true
                    }
                }
            );

            if (textTween.scrollTrigger) this.scrollTriggers.push(textTween.scrollTrigger);
            if (imgTween.scrollTrigger) this.scrollTriggers.push(imgTween.scrollTrigger);
        });
    }

    ngOnDestroy() {
        if (isPlatformBrowser(this.platformId)) {
            this.scrollTriggers.forEach(st => st.kill());
        }
    }
}
