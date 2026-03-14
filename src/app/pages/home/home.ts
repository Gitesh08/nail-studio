import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HeroSlider } from '../../components/hero-slider/hero-slider';
import { ServicesEdit } from '../../components/services-edit/services-edit';
import { SplitPromo } from '../../components/split-promo/split-promo';
import { MediaHighlights } from '../../components/media-highlights/media-highlights';
import { AsSeenIn } from '../../components/as-seen-in/as-seen-in';
import { ServicesPage } from '../services-page/services-page';
import { Lookbook } from '../lookbook/lookbook';
import { LocationsPage } from '../locations-page/locations-page';
import { EditorialMarquee } from '../../components/promos/editorial-marquee/editorial-marquee';
import { Faq } from '../../components/faq/faq';
import { TutorialsSection } from '../../components/tutorials/tutorials';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [
        CommonModule,
        HeroSlider,
        ServicesEdit,
        SplitPromo,
        MediaHighlights,
        AsSeenIn,
        ServicesPage,
        Lookbook,
        LocationsPage,
        EditorialMarquee,
        Faq,
        TutorialsSection
    ],
    templateUrl: './home.html',
    styleUrl: './home.scss'
})
export class Home {
    // Acts as the master assembly routing module. Logic is deferred to specific Smart child components.
}
