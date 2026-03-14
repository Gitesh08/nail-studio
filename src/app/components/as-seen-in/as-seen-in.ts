import { Component, ElementRef, OnInit, ViewChild, inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';

@Component({
    selector: 'app-as-seen-in',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './as-seen-in.html',
    styleUrl: './as-seen-in.scss'
})
export class AsSeenIn implements OnInit, OnDestroy {
    @ViewChild('marqueeTrack', { static: true }) marqueeTrack!: ElementRef;
    private platformId = inject(PLATFORM_ID);
    private marqueeTween: gsap.core.Tween | null = null;

    marqueeLogos = [
        'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?q=80&w=2670&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1519014816548-bf5fe059e98b?q=80&w=2695&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?q=80&w=2574&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1516975080661-422fcbc65471?q=80&w=2670&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2669&auto=format&fit=crop',
    ];

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            this.initMarquee();
        }
    }

    ngOnDestroy() {
        if (this.marqueeTween) {
            this.marqueeTween.kill();
        }
    }

    initMarquee() {
        this.marqueeTween = gsap.to(this.marqueeTrack.nativeElement, {
            xPercent: -50,
            ease: 'none',
            duration: 35, // Slow horizontal marquee
            repeat: -1
        });
    }

    pauseMarquee() {
        if (this.marqueeTween) this.marqueeTween.pause();
    }

    resumeMarquee() {
        if (this.marqueeTween) this.marqueeTween.play();
    }
}
