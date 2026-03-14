import { Directive, ElementRef, HostListener, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';

@Directive({
    selector: '[appMagnetic]',
    standalone: true
})
export class MagneticDirective {
    private el = inject(ElementRef);
    private platformId = inject(PLATFORM_ID);
    private isBrowser = false;

    constructor() {
        this.isBrowser = isPlatformBrowser(this.platformId);
    }

    @HostListener('mousemove', ['$event'])
    onMouseMove(e: MouseEvent) {
        if (!this.isBrowser || window.innerWidth <= 1024) return;

        const btn = this.el.nativeElement;
        const rect = btn.getBoundingClientRect();

        // Calculate geometric center bounds
        const dx = e.clientX - rect.left - rect.width / 2;
        const dy = e.clientY - rect.top - rect.height / 2;

        // Pull the button towards cursor smoothly (intensity fraction)
        gsap.to(btn, {
            x: dx * 0.4,
            y: dy * 0.4,
            duration: 0.6,
            ease: 'power3.out',
            overwrite: true
        });
    }

    @HostListener('mouseleave')
    onMouseLeave() {
        if (!this.isBrowser || window.innerWidth <= 1024) return;

        // Snap back using heavy spring easing
        gsap.to(this.el.nativeElement, {
            x: 0,
            y: 0,
            duration: 1,
            ease: 'elastic.out(1, 0.3)',
            overwrite: true
        });
    }
}
