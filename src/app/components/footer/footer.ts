import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AnimationService } from '../../core/services/animation.service';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
    selector: 'app-footer',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './footer.html',
    styleUrl: './footer.scss'
})
export class Footer implements OnInit {
    private animationService = inject(AnimationService);

    @ViewChild('footerContainer', { static: true }) footerContainer!: ElementRef;

    ngOnInit() {
        this.animationService.runGlobalAnimation(() => {
            const columns = this.footerContainer.nativeElement.querySelectorAll('.footer-col');

            gsap.fromTo(columns,
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    stagger: 0.2,
                    ease: 'power2.out',
                    // Adding a small delay to ensure page layout completes
                    delay: 0.1
                }
            );
        });
    }
}
