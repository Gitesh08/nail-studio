import { Component, HostListener, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';

@Component({
    selector: 'app-custom-cursor',
    standalone: true,
    imports: [CommonModule],
    template: `<div class="cursor-dot" [class.hovering]="isHovering"></div>`,
    styles: [`
    .cursor-dot {
      width: 12px;
      height: 12px;
      background: var(--color-gold);
      border-radius: 50%;
      position: fixed;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      transition: width 0.3s cubic-bezier(0.165, 0.84, 0.44, 1), height 0.3s cubic-bezier(0.165, 0.84, 0.44, 1), background-color 0.3s;
      mix-blend-mode: difference;
      
      &.hovering {
        width: 35px;
        height: 35px;
        background: var(--color-bg);
      }
    }

    /* Only show on fine pointer devices (desktops) */
    @media (pointer: coarse), (hover: none) {
      .cursor-dot {
        display: none !important;
      }
    }
  `]
})
export class CustomCursor implements OnInit {
    private platformId = inject(PLATFORM_ID);
    public isHovering = false;

    private xTo: any;
    private yTo: any;

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            // Create hyper-performant GSAP setters (skips CSS repaints)
            this.xTo = gsap.quickTo('.cursor-dot', 'x', { duration: 0.1, ease: 'power3' });
            this.yTo = gsap.quickTo('.cursor-dot', 'y', { duration: 0.1, ease: 'power3' });

            this.setupHoverListeners();
        }
    }

    @HostListener('window:mousemove', ['$event'])
    onMouseMove(e: MouseEvent) {
        if (this.xTo && this.yTo) {
            this.xTo(e.clientX);
            this.yTo(e.clientY);
        }
    }

    setupHoverListeners() {
        // Determine when the user hovers interactable targets
        document.addEventListener('mouseover', (e) => {
            const target = e.target as HTMLElement;
            if (
                target.tagName.toLowerCase() === 'a' ||
                target.tagName.toLowerCase() === 'button' ||
                target.closest('a') ||
                target.closest('button') ||
                target.classList.contains('p-dialog-mask')
            ) {
                this.isHovering = true;
            }
        });

        document.addEventListener('mouseout', (e) => {
            const target = e.target as HTMLElement;
            if (
                target.tagName.toLowerCase() === 'a' ||
                target.tagName.toLowerCase() === 'button' ||
                target.closest('a') ||
                target.closest('button') ||
                target.classList.contains('p-dialog-mask')
            ) {
                this.isHovering = false;
            }
        });
    }
}
