import { Component, ElementRef, AfterViewInit, OnDestroy, ViewChild, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { AnimationService } from '../../core/services/animation.service';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
    selector: 'app-media-highlights',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './media-highlights.html',
    styleUrl: './media-highlights.scss'
})
export class MediaHighlights implements AfterViewInit, OnDestroy {
    @ViewChild('mediaContainer', { static: true }) mediaContainer!: ElementRef;
    private animationService = inject(AnimationService);
    private router = inject(Router);
    private platformId = inject(PLATFORM_ID);
    private scrollTrigger: ScrollTrigger | null = null;

    mediaItems = [
        { src: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2669&auto=format&fit=crop', category: 'Editorial' },
        { src: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=2574&auto=format&fit=crop', category: 'Lookbook' },
        { src: 'https://images.unsplash.com/photo-1519014816548-bf5fe059e98b?q=80&w=2695&auto=format&fit=crop', category: 'Campaign' },
        { src: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=2574&auto=format&fit=crop', category: 'BTS' },
        { src: 'https://images.unsplash.com/photo-1519415510236-855911993ee0?q=80&w=2670&auto=format&fit=crop', category: 'Product' },
        { src: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?q=80&w=2670&auto=format&fit=crop', category: 'Studio' },
        { src: 'https://images.unsplash.com/photo-1610992015732-28081c70f016?q=80&w=2670&auto=format&fit=crop', category: 'Gel Art' },
        { src: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=2669&auto=format&fit=crop', category: 'Pedicure' },
        { src: 'https://images.unsplash.com/photo-1621210134015-62111b154868?q=80&w=2574&auto=format&fit=crop', category: 'Collection' },
    ];

    get displayedItems() {
        if (this.isPortfolioPage) {
            // Triple the items to prove out a massive gallery view
            return [...this.mediaItems, ...this.mediaItems, ...this.mediaItems];
        }
        return this.mediaItems;
    }

    navigateToPortfolio() {
        this.router.navigate(['/portfolio']);
    }

    get isPortfolioPage(): boolean {
        return this.router.url.includes('/portfolio');
    }

    ngAfterViewInit() {
        this.animationService.runGlobalAnimation(() => {
            const cards = this.mediaContainer.nativeElement.querySelectorAll('.highlight-card');
            const tween = gsap.fromTo(cards,
                { scale: 0.95, opacity: 0 },
                {
                    scrollTrigger: {
                        trigger: this.mediaContainer.nativeElement,
                        start: 'top 80%',
                    },
                    scale: 1,
                    opacity: 1,
                    duration: 0.8,
                    ease: 'power2.out',
                    stagger: 0.08
                }
            );
            if (tween.scrollTrigger) {
                this.scrollTrigger = tween.scrollTrigger;
            }
        });
    }

    ngOnDestroy() {
        if (isPlatformBrowser(this.platformId) && this.scrollTrigger) {
            this.scrollTrigger.kill();
        }
    }
}
