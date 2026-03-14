import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SiteConfigService } from '../../../core/services/site-config.service';

@Component({
    selector: 'app-editorial-marquee',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './editorial-marquee.html',
    styleUrl: './editorial-marquee.scss'
})
export class EditorialMarquee {
    public config = inject(SiteConfigService);

    // Multiply the text to ensure the marquee track is completely filled on ultra-wides
    items = computed(() => Array(4).fill(this.config.editorialMarquee().text));
}
