import { Component, PLATFORM_ID, inject, OnInit, OnDestroy, effect, signal, computed } from '@angular/core';
import { isPlatformBrowser, NgClass } from '@angular/common';
import { Router, RouterOutlet, NavigationStart, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import Lenis from '@studio-freight/lenis';
import { BookingStateService } from './core/services/booking-state.service';

import { Navbar } from './components/navbar/navbar';
import { Footer } from './components/footer/footer';
import { Preloader } from './components/preloader/preloader';
import { BookingModal } from './components/booking-modal/booking-modal';
import { CustomCursor } from './components/custom-cursor/custom-cursor';
import { WaxSealPromo } from './components/promos/wax-seal/wax-seal';
import { WhisperToast } from './components/promos/whisper-toast/whisper-toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Preloader, Navbar, Footer, BookingModal, CustomCursor, WaxSealPromo, WhisperToast, NgClass],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class AppComponent implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  public bookingState = inject(BookingStateService);
  private router = inject(Router);
  private lenis: any = null;
  private reqId: number | undefined;
  private routerSub!: Subscription;

  /** Drives the CSS fade-out / fade-in class on <main> */
  isTransitioning = signal(false);

  /** Hides the public navbar + footer when on admin or login routes */
  currentUrl = signal<string>('');
  isAdminRoute = computed(() => {
    const url = this.currentUrl();
    return url.startsWith('/admin') || url.startsWith('/login');
  });

  constructor() {
    // Automatically pause/resume Lenis if the booking modal toggles (public pages only)
    effect(() => {
      const isOpen = this.bookingState.isModalOpen();
      if (this.lenis) {
        if (isOpen) {
          this.lenis.stop();
        } else {
          this.lenis.start();
        }
      }
    });
  }

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    // Set initial URL and start/stop Lenis based on current route
    this.currentUrl.set(this.router.url);
    this._syncLenis(this.router.url);

    // Watch route changes — destroy Lenis on admin, recreate on public
    this.routerSub = this.router.events.pipe(
      filter(e => e instanceof NavigationStart || e instanceof NavigationEnd)
    ).subscribe(event => {
      if (event instanceof NavigationStart) {
        this.isTransitioning.set(true);
        const url = (event as NavigationStart).url;
        this.currentUrl.set(url);
        this._syncLenis(url);  // Immediately sync on navigation start
      } else {
        setTimeout(() => this.isTransitioning.set(false), 50);
      }
    });
  }

  /**
   * Destroys Lenis (and the RAF loop) when going to admin pages so it cannot
   * intercept wheel events on the admin scroll container.
   * Recreates it when returning to public pages.
   */
  private _syncLenis(url: string) {
    const isAdmin = url.startsWith('/admin') || url.startsWith('/login');

    if (isAdmin) {
      // Fully destroy — removes all event listeners including the passive:false wheel listener
      if (this.reqId) {
        cancelAnimationFrame(this.reqId);
        this.reqId = undefined;
      }
      if (this.lenis) {
        this.lenis.destroy();
        this.lenis = null;
      }
    } else {
      // Public page — create Lenis if not already running
      if (!this.lenis) {
        this.lenis = new Lenis({
          duration: 1.2,
          easing: (t: any) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: 'vertical',
          gestureOrientation: 'vertical',
          smoothWheel: true,
        });

        const raf = (time: number) => {
          this.lenis.raf(time);
          this.reqId = requestAnimationFrame(raf);
        };
        this.reqId = requestAnimationFrame(raf);
      }
    }
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId)) {
      if (this.reqId) cancelAnimationFrame(this.reqId);
      if (this.lenis) this.lenis.destroy();
      this.routerSub?.unsubscribe();
    }
  }
}
