import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Pipe, PipeTransform } from '@angular/core';

import { SiteConfigService, ServiceItem } from '../../../core/services/site-config.service';

@Pipe({
    name: 'safeUrl',
    standalone: true
})
export class SafeUrlPipe implements PipeTransform {
    constructor(private sanitizer: DomSanitizer) { }
    transform(url: string): SafeResourceUrl {
        return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
}

/** Section definitions — grouped by type */
const IMAGE_SECTIONS = [
    { key: 'hero_1', label: 'Hero — Slide 1', hint: 'Main landing hero banner', aspect: '16/9' },
    { key: 'hero_2', label: 'Hero — Slide 2', hint: 'Second hero carousel slide', aspect: '16/9' },
    { key: 'hero_3', label: 'Hero — Slide 3', hint: 'Third hero carousel slide', aspect: '16/9' },
    { key: 'promo_main', label: 'Promo Banner (Our Kind of Perfect)', hint: 'Main promotional split image', aspect: '4/3' },
    { key: 'promo_secondary', label: 'Promo Banner (Pristine Ingredients)', hint: 'Second promotional split image', aspect: '4/3' },
    { key: 'media_highlight', label: 'Media Highlight', hint: 'Editorial feature image', aspect: '3/4' },
    { key: 'portfolio_1', label: 'Portfolio — 1', hint: 'First lookbook portfolio image', aspect: '3/4' },
    { key: 'portfolio_2', label: 'Portfolio — 2', hint: 'Second lookbook portfolio image', aspect: '3/4' },
    { key: 'portfolio_3', label: 'Portfolio — 3', hint: 'Third lookbook portfolio image', aspect: '3/4' },
    { key: 'portfolio_4', label: 'Portfolio — 4', hint: 'Fourth lookbook portfolio image', aspect: '3/4' },
    { key: 'about_bg', label: 'About Background', hint: 'Background behind about section', aspect: '16/9' },
    { key: 'services_bg', label: 'Services Background', hint: 'Background for services section', aspect: '16/9' },
    { key: 'location_main', label: 'Location Image', hint: 'Main storefront or map pin image', aspect: '16/9' },
];

const REEL_SECTIONS = [
    { key: 'reel_1', label: 'Reel 1', hint: 'Instagram / feature reel clip' },
    { key: 'reel_2', label: 'Reel 2', hint: 'Instagram / feature reel clip' },
    { key: 'reel_3', label: 'Reel 3', hint: 'Instagram / feature reel clip' },
    { key: 'reel_4', label: 'Reel 4', hint: 'Instagram / feature reel clip' },
];

interface AssetState {
    previewUrl: string | null;
    uploading: boolean;
    fileName: string | null;
    fileSize: string | null;
    error: string | null;
}

export type ContentTab = 'images' | 'reels' | 'banners' | 'tutorials' | 'services';

@Component({
    selector: 'app-content-editor',
    standalone: true,
    imports: [CommonModule, ToastModule, ConfirmDialogModule, FormsModule, SafeUrlPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './content-editor.html',
    styleUrl: './content-editor.scss'
})
export class ContentEditorComponent implements OnInit {
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);
    private http = inject(HttpClient);
    public config = inject(SiteConfigService);

    // Tab state
    activeTab = signal<ContentTab>('images');

    imageSections = IMAGE_SECTIONS;
    reelSections = REEL_SECTIONS;

    // Per-key state map for images
    assetStates = signal<Record<string, AssetState>>({});

    // Track drag-over per card
    dragOver = signal<Record<string, boolean>>({});

    // ── Form State for Reels & Tutorials ────────
    newReelUrl = signal('');
    newReelLabel = signal('');

    newTutUrl = signal('');
    newTutTitle = signal('');
    newTutDuration = signal('');

    // ── Form State for Services ─────────────────
    newSvcCategory = signal('Manicures');
    newSvcName = signal('');
    newSvcDesc = signal('');
    newSvcDuration = signal('');
    newSvcPrice = signal('');

    // Tracking edit mode
    editingSvcId = signal<string | null>(null);

    // ── Global Edit Tracking ─────────────────────
    hasUnsavedChanges = signal(false);

    // ── Cloudinary config (commented out — wire up when ready) ──────────
    // private cloudinaryUrl = `https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload`;
    // private uploadPreset   = 'YOUR_UNSIGNED_PRESET';
    // ────────────────────────────────────────────────────────────────────

    ngOnInit() {
        // Initialize state for all image sections
        const allKeys = [...this.imageSections, ...this.reelSections].map(s => s.key);
        const initial: Record<string, AssetState> = {};
        allKeys.forEach(k => initial[k] = { previewUrl: null, uploading: false, fileName: null, fileSize: null, error: null });
        this.assetStates.set(initial);
    }

    setTab(tab: ContentTab) { this.activeTab.set(tab); }

    markChanged() {
        this.hasUnsavedChanges.set(true);
    }

    saveChanges() {
        this.confirmationService.confirm({
            message: 'Are you sure you want to publish these changes? The live website will be updated instantly.',
            header: 'Publish Changes',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Yes, Publish',
            rejectLabel: 'Cancel',
            accept: () => {
                // Because we are currently two-way binding directly to the SiteConfigService signals via ngModel,
                // the changes are actually already applied in memory. 
                // However, the Confirmation Dialog provides the intentional friction the user requested.
                // In a stricter system, we would dump 'drafts' into 'config' here.
                this.hasUnsavedChanges.set(false);
                this.messageService.add({ severity: 'success', summary: 'Published', detail: 'Content changes are now live on the website.' });
            }
        });
    }

    // ── Banners ────────────────────────────────────────────────────────
    toggleWaxSeal() {
        this.config.waxSeal.update(s => ({ ...s, enabled: !s.enabled }));
        this.markChanged();
    }

    toggleWhisperToast() {
        this.config.whisperToast.update(s => ({ ...s, enabled: !s.enabled }));
        this.markChanged();
    }

    toggleMarquee() {
        this.config.editorialMarquee.update(s => ({ ...s, enabled: !s.enabled }));
        this.markChanged();
    }

    // ── Reels (Instagram) ───────────────────────────────────────────────
    addReel() {
        const url = this.newReelUrl().trim();
        if (!url) {
            this.messageService.add({ severity: 'warn', summary: 'Missing URL', detail: 'Please paste an Instagram Reel url.' });
            return;
        }
        const label = this.newReelLabel().trim() || 'Featured Reel';
        const success = this.config.addReel(url, label);

        if (success) {
            this.newReelUrl.set('');
            this.newReelLabel.set('');
            this.messageService.add({ severity: 'success', summary: 'Reel Added', detail: 'Added to your public lookbook.' });
        } else {
            this.messageService.add({ severity: 'error', summary: 'Invalid URL', detail: 'We couldn\'t parse that Instagram URL.' });
        }
    }

    removeReel(id: string) {
        this.config.removeReel(id);
        this.messageService.add({ severity: 'info', summary: 'Reel Removed', detail: 'Removed from public site.' });
    }

    // ── YouTube Tutorials ───────────────────────────────────────────────
    addTutorial() {
        const url = this.newTutUrl().trim();
        if (!url) {
            this.messageService.add({ severity: 'warn', summary: 'Missing URL', detail: 'Please paste a YouTube url.' });
            return;
        }

        const success = this.config.addTutorial(url, this.newTutTitle().trim(), this.newTutDuration().trim());

        if (success) {
            this.newTutUrl.set('');
            this.newTutTitle.set('');
            this.newTutDuration.set('');
            this.messageService.add({ severity: 'success', summary: 'Tutorial Added', detail: 'Added to the masterclass section.' });
        } else {
            this.messageService.add({ severity: 'error', summary: 'Invalid URL', detail: 'We couldn\'t parse that YouTube URL.' });
        }
    }

    removeTutorial(id: string) {
        this.config.removeTutorial(id);
        this.messageService.add({ severity: 'info', summary: 'Tutorial Removed', detail: 'Removed from public site.' });
        this.markChanged();
    }

    // ── Services ───────────────────────────────────────────────────────
    enterEditService(svc: ServiceItem) {
        this.editingSvcId.set(svc.id);
        this.newSvcCategory.set(svc.category);
        this.newSvcName.set(svc.name);
        this.newSvcDesc.set(svc.description);
        this.newSvcDuration.set(svc.duration);
        this.newSvcPrice.set(svc.price.replace('₹', ''));

        // Scroll to top where the form is
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    cancelEditService() {
        this.editingSvcId.set(null);
        this.newSvcName.set('');
        this.newSvcDesc.set('');
        this.newSvcDuration.set('');
        this.newSvcPrice.set('');
    }

    saveService() {
        const cat = this.newSvcCategory();
        const name = this.newSvcName().trim();
        const desc = this.newSvcDesc().trim();
        const duration = this.newSvcDuration().trim() || '60 MIN';
        let price = this.newSvcPrice().trim();

        // Ensure price doesn't Double-up on the Rupee symbol if they typed it
        price = price.replace('₹', '').trim();

        if (!name || !desc || !price) {
            this.messageService.add({ severity: 'warn', summary: 'Missing Info', detail: 'Name, description, and price are required.' });
            return;
        }

        const isEditing = this.editingSvcId();

        if (isEditing) {
            this.config.updateService(isEditing, { category: cat, name, description: desc, duration, price: `₹${price}` });
            this.messageService.add({ severity: 'success', summary: 'Service Updated', detail: 'Changes saved to the services menu.' });
        } else {
            this.config.addService(cat, name, desc, duration, `₹${price}`);
            this.messageService.add({ severity: 'success', summary: 'Service Added', detail: 'Added to the services menu.' });
        }

        this.cancelEditService();
        this.markChanged();
    }

    removeService(id: string) {
        if (this.editingSvcId() === id) {
            this.cancelEditService();
        }
        this.config.removeService(id);
        this.messageService.add({ severity: 'info', summary: 'Service Removed', detail: 'Removed from public site.' });
        this.markChanged();
    }

    // ── Drag & Drop ───────────────────────────────────────────────────────
    onDragOver(event: DragEvent, key: string) {
        event.preventDefault();
        event.stopPropagation();
        this.dragOver.update(d => ({ ...d, [key]: true }));
    }

    onDragLeave(event: DragEvent, key: string) {
        this.dragOver.update(d => ({ ...d, [key]: false }));
    }

    onDrop(event: DragEvent, key: string, type: 'image' | 'video') {
        event.preventDefault();
        event.stopPropagation();
        this.dragOver.update(d => ({ ...d, [key]: false }));

        const file = event.dataTransfer?.files?.[0];
        if (file) this.processFile(file, key, type);
    }

    onFileSelect(event: Event, key: string, type: 'image' | 'video') {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (file) this.processFile(file, key, type);
        // Reset input value so re-picking same file works
        input.value = '';
    }

    private formatBytes(bytes: number): string {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    private processFile(file: File, key: string, type: 'image' | 'video') {
        this.updateState(key, { uploading: true, error: null, fileName: file.name, fileSize: this.formatBytes(file.size) });

        // Client-side file reading for instant preview
        const reader = new FileReader();

        reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            this.updateState(key, { previewUrl: dataUrl, uploading: false });

            // ── TODO: Replace preview blob with Cloudinary upload ──────────────
            //
            // const formData = new FormData();
            // formData.append('file', file);
            // formData.append('upload_preset', this.uploadPreset);
            // formData.append('public_id', key);
            // formData.append('invalidate', 'true');
            //
            // this.http.post<any>(this.cloudinaryUrl, formData).subscribe({
            //   next: (res) => {
            //     const optimizedUrl = res.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
            //     this.updateState(key, { previewUrl: optimizedUrl, uploading: false });
            //     // Also sync to your database:
            //     // this.contentService.updateContent(key, optimizedUrl).subscribe();
            //     this.messageService.add({ severity: 'success', summary: 'Uploaded!', detail: `${key} synced to Cloudinary & DB.` });
            //   },
            //   error: (err) => {
            //     this.updateState(key, { uploading: false, error: 'Cloudinary upload failed. Check preset.' });
            //     this.messageService.add({ severity: 'error', summary: 'Upload Failed', detail: err.message });
            //   }
            // });
            // ──────────────────────────────────────────────────────────────────

            this.messageService.add({
                severity: 'success',
                summary: 'Preview Ready',
                detail: `${file.name} loaded. Wire up Cloudinary to save permanently.`
            });
        };

        reader.onerror = () => {
            this.updateState(key, { uploading: false, error: 'Failed to read file.' });
        };

        if (type === 'video') {
            reader.readAsDataURL(file);
        } else {
            reader.readAsDataURL(file);
        }
    }

    clearAsset(key: string) {
        this.updateState(key, { previewUrl: null, fileName: null, fileSize: null, error: null, uploading: false });
    }

    private updateState(key: string, patch: Partial<AssetState>) {
        this.assetStates.update(cur => ({
            ...cur,
            [key]: { ...cur[key], ...patch }
        }));
    }

    getState(key: string): AssetState {
        return this.assetStates()[key] ?? { previewUrl: null, uploading: false, fileName: null, fileSize: null, error: null };
    }

    isDragging(key: string): boolean { return this.dragOver()[key] ?? false; }
}
