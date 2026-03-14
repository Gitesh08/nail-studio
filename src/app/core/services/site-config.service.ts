import { Injectable, signal, computed, effect } from '@angular/core';


// ─── Interfaces ───────────────────────────────────────────
export interface BannerWaxSeal {
    enabled: boolean;
    text: string;
}

export interface BannerWhisperToast {
    enabled: boolean;
    heading: string;
    body: string;
}

export interface ReelItem {
    id: string;
    url: string;       // Original Instagram reel URL pasted by admin
    embedUrl: string;  // Derived embed URL: instagram.com/reel/{code}/embed/
    shortcode: string; // Instagram reel shortcode
    label: string;     // Admin-assigned label e.g. "Behind the scenes"
}

export interface TutorialItem {
    id: string;
    title: string;
    url: string;         // Original YouTube URL
    embedUrl: string;    // youtube.com/embed/{videoId}
    thumbUrl: string;    // img.youtube.com/vi/{videoId}/hqdefault.jpg (no API key needed)
    videoId: string;
    duration: string;    // Optional — admin can fill in e.g. "3:42"
}

export interface ServiceItem {
    id: string;
    category: string;
    name: string;
    description: string;
    duration: string;
    price: string;
    image?: string;
}

// ─── Service ──────────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class SiteConfigService {

    // ── Banner: Wax Seal promo (bottom-left corner popup) ─
    waxSeal = signal<BannerWaxSeal>({
        enabled: true,
        text: 'Complimentary Gel Upgrade on First Visit',
    });

    // ── Banner: Whisper Toast (scroll-triggered bottom toast)
    whisperToast = signal<BannerWhisperToast>({
        enabled: true,
        heading: 'A Private Invitation',
        body: 'Reserve a Spa Gel Manicure today and receive a complimentary tension-relief hand massage.',
    });

    // ── Banner: Editorial Marquee (homepage scrolling bar)
    editorialMarquee = signal({
        enabled: true,
        text: 'EXCLUSIVE OFFER: ENJOY COMPLIMENTARY CHAMPAGNE WITH ANY SIGNATURE SPA SERVICE',
    });

    // ── Instagram Reels ─────────────────────────────────
    reels = signal<ReelItem[]>([]);

    // ── YouTube Tutorials ───────────────────────────────
    tutorials = signal<TutorialItem[]>([]);

    // ── Services ─────────────────────────────────────────
    services = signal<ServiceItem[]>([
        { id: '1', category: 'Manicures', name: 'Signature Manicure', description: 'Our quintessential service. Includes shaping, cuticle care, a soothing massage, and premium polish.', duration: '45 MIN', price: '₹45', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=2574&auto=format&fit=crop' },
        { id: '2', category: 'Manicures', name: 'Spa Gel Manicure', description: 'Long-lasting high gloss gel polish cured perfectly, paired with an exfoliating hand scrub.', duration: '60 MIN', price: '₹65', image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?q=80&w=2670&auto=format&fit=crop' },
        { id: '3', category: 'Pedicures', name: 'Deluxe Pedicure', description: 'A luxurious soak, callus treatment, organic scrub, reflexology massage, and perfect polish.', duration: '60 MIN', price: '₹75', image: 'https://images.unsplash.com/photo-1519014816548-bf5fe059e98b?q=80&w=2695&auto=format&fit=crop' },
        { id: '4', category: 'Pedicures', name: 'Jelly Spa Pedicure', description: 'Immerse your feet in a soothing jelly bath that deeply hydrates and detoxifies.', duration: '75 MIN', price: '₹90', image: 'https://images.unsplash.com/photo-1519415510236-855911993ee0?q=80&w=2670&auto=format&fit=crop' },
        { id: '5', category: 'Enhancements', name: 'Acrylic Full Set', description: 'Durable, flawlessly sculpted extensions customized to your preferred length and shape.', duration: '90 MIN', price: '₹85', image: 'https://images.unsplash.com/photo-1621210134015-62111b154868?q=80&w=2574&auto=format&fit=crop' },
        { id: '6', category: 'Enhancements', name: 'Dip Powder', description: 'A lightweight, durable alternative to acrylics that fortifies natural nails.', duration: '60 MIN', price: '₹60', image: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2669&auto=format&fit=crop' }
    ]);

    // ── Computed helpers ────────────────────────────────
    enabledReels = computed(() => this.reels());
    enabledTuts = computed(() => this.tutorials());

    constructor() {
        this.loadFromStorage();
        effect(() => {
            this.saveToStorage();
        });
    }

    private loadFromStorage() {
        if (typeof localStorage !== 'undefined') {
            try {
                const r = localStorage.getItem('ns_reels');
                if (r) this.reels.set(JSON.parse(r));

                const t = localStorage.getItem('ns_tuts');
                if (t) this.tutorials.set(JSON.parse(t));

                const w = localStorage.getItem('ns_wax');
                if (w) this.waxSeal.set(JSON.parse(w));

                const wh = localStorage.getItem('ns_whisper');
                if (wh) this.whisperToast.set(JSON.parse(wh));

                const m = localStorage.getItem('ns_marquee');
                if (m) this.editorialMarquee.set(JSON.parse(m));

                const s = localStorage.getItem('ns_services');
                if (s) {
                    const parsed = JSON.parse(s);
                    // Check if the cached array uses the old schema (missing 'image' property)
                    if (Array.isArray(parsed) && parsed.length > 0 && (!('name' in parsed[0]) || !('image' in parsed[0]))) {
                        console.warn("Discarding old services schema from localStorage.");
                    } else {
                        this.services.set(parsed);
                    }
                }
            } catch (e) {
                console.error("Failed to parse config from localStorage", e);
            }
        }
    }

    private saveToStorage() {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('ns_reels', JSON.stringify(this.reels()));
            localStorage.setItem('ns_tuts', JSON.stringify(this.tutorials()));
            localStorage.setItem('ns_wax', JSON.stringify(this.waxSeal()));
            localStorage.setItem('ns_whisper', JSON.stringify(this.whisperToast()));
            localStorage.setItem('ns_marquee', JSON.stringify(this.editorialMarquee()));
            localStorage.setItem('ns_services', JSON.stringify(this.services()));
        }
    }

    // ─────────────────────────────────────────────────────
    // URL Parsers
    // ─────────────────────────────────────────────────────

    /**
     * Parse an Instagram Reel URL → shortcode + embed URL.
     * Accepts:
     *   https://www.instagram.com/reel/ABC123/
     *   https://instagram.com/reels/ABC123/?igsh=…
     *   https://www.instagram.com/p/ABC123/       (post shortcode)
     */
    parseInstagramReel(url: string): { shortcode: string; embedUrl: string } | null {
        try {
            const u = new URL(url.trim());
            const parts = u.pathname.split('/').filter(Boolean);
            // pathname: ['reel','ABC123'] or ['reels','ABC123'] or ['p','ABC123']
            const idx = parts.findIndex(p => p === 'reel' || p === 'reels' || p === 'p');
            if (idx === -1 || !parts[idx + 1]) return null;
            const shortcode = parts[idx + 1];
            const embedUrl = `https://www.instagram.com/reel/${shortcode}/embed/`;
            return { shortcode, embedUrl };
        } catch {
            return null;
        }
    }

    /**
     * Parse a YouTube URL → videoId + embed URL + thumbnail URL.
     * Accepts:
     *   https://www.youtube.com/watch?v=dQw4w9WgXcQ
     *   https://youtu.be/dQw4w9WgXcQ
     *   https://www.youtube.com/shorts/dQw4w9WgXcQ
     */
    parseYouTubeUrl(url: string): { videoId: string; embedUrl: string; thumbUrl: string } | null {
        try {
            const u = new URL(url.trim());
            let videoId = '';

            if (u.hostname === 'youtu.be') {
                videoId = u.pathname.replace('/', '');
            } else if (u.pathname.startsWith('/shorts/')) {
                videoId = u.pathname.split('/shorts/')[1]?.split('/')[0] ?? '';
            } else {
                videoId = u.searchParams.get('v') ?? '';
            }

            if (!videoId) return null;

            return {
                videoId,
                embedUrl: `https://www.youtube.com/embed/${videoId}`,
                thumbUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
            };
        } catch {
            return null;
        }
    }

    // ─────────────────────────────────────────────────────
    // Reel CRUD
    // ─────────────────────────────────────────────────────

    addReel(url: string, label: string): boolean {
        const parsed = this.parseInstagramReel(url);
        if (!parsed) return false;
        this.reels.update(list => [
            ...list,
            { id: crypto.randomUUID(), url, label, ...parsed }
        ]);
        return true;
    }

    removeReel(id: string) {
        this.reels.update(list => list.filter(r => r.id !== id));
    }

    // ─────────────────────────────────────────────────────
    // Tutorial CRUD
    // ─────────────────────────────────────────────────────

    addTutorial(url: string, title: string, duration: string): boolean {
        const parsed = this.parseYouTubeUrl(url);
        if (!parsed) return false;
        this.tutorials.update(list => [
            ...list,
            { id: crypto.randomUUID(), url, title: title || 'Untitled Tutorial', duration, ...parsed }
        ]);
        return true;
    }

    removeTutorial(id: string) {
        this.tutorials.update(list => list.filter(t => t.id !== id));
    }

    updateTutorialTitle(id: string, title: string) {
        this.tutorials.update(list => list.map(t => t.id === id ? { ...t, title } : t));
    }

    // ─────────────────────────────────────────────────────
    // Services CRUD
    // ─────────────────────────────────────────────────────

    addService(category: string, name: string, description: string, duration: string, price: string) {
        this.services.update(list => [
            ...list,
            { id: crypto.randomUUID(), category, name, description, duration, price }
        ]);
    }

    updateService(id: string, updates: Partial<ServiceItem>) {
        this.services.update(list => list.map(s => s.id === id ? { ...s, ...updates } : s));
    }

    removeService(id: string) {
        this.services.update(list => list.filter(s => s.id !== id));
    }
}
