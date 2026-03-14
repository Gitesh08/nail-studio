import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SiteConfigService } from '../../core/services/site-config.service';

@Component({
    selector: 'app-tutorials',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './tutorials.html',
    styleUrl: './tutorials.scss'
})
export class TutorialsSection {
    public config = inject(SiteConfigService);
}
