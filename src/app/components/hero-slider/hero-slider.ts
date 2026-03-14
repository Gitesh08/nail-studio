import { Component, ElementRef, ViewChild, ViewChildren, QueryList, AfterViewInit, HostListener, Inject, PLATFORM_ID, OnDestroy, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { BookingStateService } from '../../core/services/booking-state.service';
import { MagneticDirective } from '../../core/directives/magnetic.directive';

interface Slide {
    image: string;
    title: string;
    subtitle: string;
}

@Component({
    selector: 'app-hero-slider',
    standalone: true,
    imports: [CommonModule, MagneticDirective],
    templateUrl: './hero-slider.html',
    styleUrl: './hero-slider.scss'
})
export class HeroSlider implements AfterViewInit, OnDestroy {
    @ViewChild('sliderContainer') sliderContainer!: ElementRef;
    @ViewChildren('slideBg') slideBgs!: QueryList<ElementRef>;
    @ViewChildren('textMaskInner') textMasks!: QueryList<ElementRef>;

    slides: Slide[] = [
        {
            image: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2669&auto=format&fit=crop&fm=webp',
            title: 'Your Time to Shine',
            subtitle: 'Experience the epitome of luxury nail care at Nail Studio.'
        },
        {
            image: 'https://images.unsplash.com/photo-1519014816548-bf5fe059e98b?q=80&w=2695&auto=format&fit=crop&fm=webp',
            title: 'Flawless Extensions',
            subtitle: 'Precision sculpting designed to last and elevate your style.'
        },
        {
            image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=2574&auto=format&fit=crop&fm=webp',
            title: 'Bespoke Nail Art',
            subtitle: 'Intricate details and modern aesthetics for the bold and beautiful.'
        }
    ];

    activeIndex = 0;
    isBrowser = false;
    autoPlayTimer: any;
    public bookingState = inject(BookingStateService);

    // Touch handlers
    touchStartX = 0;
    touchEndX = 0;

    constructor(@Inject(PLATFORM_ID) platformId: Object) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    ngAfterViewInit() {
        if (!this.isBrowser) return;
        this.initSlideAnimations();
        this.startAutoPlay();
    }

    ngOnDestroy() {
        if (this.autoPlayTimer) clearInterval(this.autoPlayTimer);
        gsap.killTweensOf(this.slideBgs?.toArray().map(el => el.nativeElement));
        gsap.killTweensOf(this.textMasks?.toArray().map(el => el.nativeElement));
    }

    initSlideAnimations() {
        const bgs = this.slideBgs.toArray();
        const texts = this.textMasks.toArray();

        // Reset all
        gsap.set(bgs.map(bg => bg.nativeElement), { scale: 1 });
        gsap.set(texts.map(txt => txt.nativeElement), { yPercent: 100 });

        // Animate active
        const activeBg = bgs[this.activeIndex].nativeElement;
        const activeText = texts[this.activeIndex].nativeElement;

        // Ken Burns Continuous Zoom
        gsap.to(activeBg, {
            scale: 1.05,
            duration: 5,
            ease: 'none' // linear continuous zoom
        });

        // Text Reveal slide up
        gsap.to(activeText, {
            yPercent: 0,
            duration: 1.2,
            ease: 'power4.out',
            delay: 0.3
        });
    }

    nextSlide() {
        const oldIndex = this.activeIndex;
        this.activeIndex = (this.activeIndex + 1) % this.slides.length;
        this.transitionSlide(oldIndex);
    }

    prevSlide() {
        const oldIndex = this.activeIndex;
        this.activeIndex = (this.activeIndex - 1 + this.slides.length) % this.slides.length;
        this.transitionSlide(oldIndex);
    }

    transitionSlide(oldIndex: number) {
        if (!this.isBrowser) return;

        // Reset AutoPlay
        this.startAutoPlay();

        const texts = this.textMasks.toArray();
        const oldText = texts[oldIndex].nativeElement;

        // Slide old text away
        gsap.to(oldText, {
            yPercent: -100,
            duration: 0.8,
            ease: 'power3.in',
            onComplete: () => {
                // Run init for the new slide config once old is out
                this.initSlideAnimations();
            }
        });

        // Reset old Ken burns instantly
        const oldBg = this.slideBgs.toArray()[oldIndex].nativeElement;
        gsap.killTweensOf(oldBg);
    }

    startAutoPlay() {
        if (!this.isBrowser) return;
        if (this.autoPlayTimer) clearInterval(this.autoPlayTimer);
        this.autoPlayTimer = setInterval(() => {
            this.nextSlide();
        }, 5000);
    }

    // Mobile Touch Swipes
    @HostListener('touchstart', ['$event'])
    onTouchStart(event: TouchEvent) {
        this.touchStartX = event.changedTouches[0].screenX;
    }

    @HostListener('touchend', ['$event'])
    onTouchEnd(event: TouchEvent) {
        this.touchEndX = event.changedTouches[0].screenX;
        this.handleSwipe();
    }

    handleSwipe() {
        const deltaX = this.touchEndX - this.touchStartX;
        if (Math.abs(deltaX) > 50) { // Threshold
            if (deltaX > 0) {
                this.prevSlide(); // Swipe Right
            } else {
                this.nextSlide(); // Swipe Left
            }
        }
    }

    // Desktop Micro-Parallax
    @HostListener('mousemove', ['$event'])
    onMouseMove(event: MouseEvent) {
        if (!this.isBrowser || window.innerWidth <= 1024) return;

        const bgs = this.slideBgs.toArray();
        const activeBg = bgs[this.activeIndex].nativeElement;

        const xPos = (event.clientX / window.innerWidth - 0.5) * 20; // max shift 20px
        const yPos = (event.clientY / window.innerHeight - 0.5) * 20;

        // Move in *opposite* direction of cursor
        gsap.to(activeBg, {
            x: -xPos,
            y: -yPos,
            duration: 1,
            ease: 'power2.out',
            overwrite: 'auto' // ensure it doesn't conflict violently with Ken burns scale
        });
    }
}
