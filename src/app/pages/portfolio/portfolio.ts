import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MediaHighlights } from '../../components/media-highlights/media-highlights';

@Component({
    selector: 'app-portfolio',
    standalone: true,
    imports: [CommonModule, MediaHighlights],
    templateUrl: './portfolio.html',
    styleUrl: './portfolio.scss'
})
export class Portfolio { }
