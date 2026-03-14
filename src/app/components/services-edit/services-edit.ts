import { Component, ElementRef, OnInit, ViewChild, inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { SiteConfigService } from '../../core/services/site-config.service';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
    selector: 'app-services-edit',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './services-edit.html',
    styleUrl: './services-edit.scss'
})
export class ServicesEdit implements OnInit, OnDestroy {
    @ViewChild('scrollSection', { static: true }) scrollSection!: ElementRef;
    @ViewChild('scrollTrack', { static: true }) scrollTrack!: ElementRef;

    private platformId = inject(PLATFORM_ID);
    public config = inject(SiteConfigService);
    private mm = gsap.matchMedia();

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            this.initHorizontalScroll();
        }
    }

    ngOnDestroy() {
        if (isPlatformBrowser(this.platformId)) {
            this.mm.revert(); // Automatically kills ScrollTriggers created in matchMedia
        }
    }

    initHorizontalScroll() {
        const section = this.scrollSection.nativeElement;
        const track = this.scrollTrack.nativeElement;

        // Run on ALL screen sizes — vertical scroll drives horizontal card movement
        this.mm.add('all', () => {
            // Calculate how far to scroll based on track width vs viewport width
            const getScrollAmount = () => -(track.scrollWidth - window.innerWidth);

            gsap.to(track, {
                x: getScrollAmount,
                ease: 'none',
                scrollTrigger: {
                    trigger: section,
                    start: 'bottom bottom', // Pins when the top of the section is 15% from the top of the screen
                    end: () => `+=${getScrollAmount() * -1}`,
                    pin: true,
                    scrub: 1,
                    invalidateOnRefresh: true
                }
            });

            return () => { };
        });
    }
}
