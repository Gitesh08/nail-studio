import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SiteConfigService } from '../../../core/services/site-config.service';

@Component({
    selector: 'app-wax-seal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './wax-seal.html',
    styleUrl: './wax-seal.scss'
})
export class WaxSealPromo {
    public config = inject(SiteConfigService);
    isHovered = false;
    isDismissed = false;

    dismiss() { this.isDismissed = true; }
}
