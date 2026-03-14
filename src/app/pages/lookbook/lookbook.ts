import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LookbookGrid, LookbookImage } from './lookbook-grid/lookbook-grid';
import { DialogModule } from 'primeng/dialog';

@Component({
    selector: 'app-lookbook',
    standalone: true,
    imports: [CommonModule, LookbookGrid, DialogModule],
    templateUrl: './lookbook.html',
    styleUrl: './lookbook.scss'
})
export class Lookbook {

    // Entire dataset
    private allImages: LookbookImage[] = [
        { id: '1', category: 'Editorial', url: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2669&auto=format&fit=crop', alt: 'Editorial nail art' },
        { id: '2', category: 'Lookbook', url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=2574&auto=format&fit=crop', alt: 'Classic lookbook style' },
        { id: '3', category: 'Bridal', url: 'https://images.unsplash.com/photo-1519014816548-bf5fe059e98b?q=80&w=2695&auto=format&fit=crop', alt: 'Elegant bridal nails' },
        { id: '4', category: 'Editorial', url: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?q=80&w=2670&auto=format&fit=crop', alt: 'Spa interior aesthetic' },
        { id: '5', category: 'Bridal', url: 'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?q=80&w=2574&auto=format&fit=crop', alt: 'High quality polishes' },
        { id: '6', category: 'Lookbook', url: 'https://images.unsplash.com/photo-1516975080661-422fcbc65471?q=80&w=2670&auto=format&fit=crop', alt: 'Relaxing spa environment' }
    ];

    // Filters State
    categories = ['All', 'Editorial', 'Lookbook', 'Bridal'];
    activeCategory = signal<string>('All');

    // Computed filter
    filteredImages = computed(() => {
        const active = this.activeCategory();
        if (active === 'All') {
            return this.allImages;
        }
        return this.allImages.filter(img => img.category === active);
    });

    // Lightbox State
    displayLightbox = signal<boolean>(false);
    selectedImage = signal<LookbookImage | null>(null);

    setCategory(category: string) {
        this.activeCategory.set(category);
    }

    openLightbox(image: LookbookImage) {
        this.selectedImage.set(image);
        this.displayLightbox.set(true);
    }

    closeLightbox() {
        this.displayLightbox.set(false);
        this.selectedImage.set(null);
    }
}
