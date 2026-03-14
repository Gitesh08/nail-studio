import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';

@Injectable({
    providedIn: 'root'
})
export class AnimationService {
    private platformId = inject(PLATFORM_ID);

    // matchMedia context
    private mm = gsap.matchMedia();

    constructor() { }

    /**
     * Run heavily responsive animations safely isolated to the browser
     */
    public runGlobalAnimation(animationFn: () => void) {
        if (isPlatformBrowser(this.platformId)) {
            // Apply to all contexts instead of strictly locking to Desktop
            this.mm.add('all', () => {
                animationFn();

                // Optional return for cleanup on unmatch
                return () => {
                    gsap.killTweensOf('*');
                };
            });
        }
    }

    public getMatchMedia() {
        return this.mm;
    }
}
