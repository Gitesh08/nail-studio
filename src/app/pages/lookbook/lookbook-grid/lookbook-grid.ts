import { Component, Input, Output, EventEmitter, OnInit, inject, PLATFORM_ID, OnDestroy, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimationService } from '../../../core/services/animation.service';

gsap.registerPlugin(ScrollTrigger);

export interface LookbookImage {
    id: string;
    category: string;
    url: string;
    alt: string;
}

@Component({
    selector: 'app-lookbook-grid',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './lookbook-grid.html',
    styleUrl: './lookbook-grid.scss'
})
export class LookbookGrid implements OnInit, OnDestroy {
    @Input() images: LookbookImage[] = [];
    @Output() imageClick = new EventEmitter<LookbookImage>();

    readonly MOBILE_CAP = 9;
    showAll = signal(false);

    private platformId = inject(PLATFORM_ID);
    private animationService = inject(AnimationService);
    private router = inject(Router);
    private scrollTriggers: ScrollTrigger[] = [];

    get displayedImages(): LookbookImage[] {
        if (this.showAll() || window.innerWidth >= 768) {
            return this.images;
        }
        return this.images.slice(0, this.MOBILE_CAP);
    }

    navigateToLookbook() {
        this.router.navigate(['/lookbook']);
    }

    ngOnInit() {
        if (this.router.url.includes('/lookbook')) {
            this.showAll.set(true);
        }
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
            const triggers = ScrollTrigger.batch('.lookbook-item', {
                onEnter: (elements) => {
                    gsap.fromTo(elements,
                        { y: 50, opacity: 0 },
                        { y: 0, opacity: 1, stagger: 0.15, duration: 0.8, ease: 'power2.out', overwrite: true }
                    );
                },
                once: true
            });
            this.scrollTriggers = triggers;
        });
    }

    onImageClick(img: LookbookImage) {
        this.imageClick.emit(img);
    }
}
