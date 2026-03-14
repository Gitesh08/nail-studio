import { Component, ElementRef, OnInit, ViewChild, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';

@Component({
    selector: 'app-preloader',
    standalone: true,
    templateUrl: './preloader.html',
    styleUrl: './preloader.scss'
})
export class Preloader implements OnInit {
    @ViewChild('preloaderRef', { static: true }) preloaderRef!: ElementRef;
    private platformId = inject(PLATFORM_ID);

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            // Trigger out animation after a short delay
            gsap.to(this.preloaderRef.nativeElement, {
                yPercent: -100,
                ease: 'expo.inOut',
                duration: 1.5,
                delay: 0.5,
                onComplete: () => {
                    // ensure it doesn't block clicks after animating
                    this.preloaderRef.nativeElement.style.display = 'none';
                }
            });
        }
    }
}
