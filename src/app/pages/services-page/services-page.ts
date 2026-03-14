import { Component, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceList } from './service-list/service-list';
import { SiteConfigService } from '../../core/services/site-config.service';

@Component({
    selector: 'app-services-page',
    standalone: true,
    imports: [CommonModule, ServiceList],
    templateUrl: './services-page.html',
    styleUrl: './services-page.scss'
})
export class ServicesPage {

    private config = inject(SiteConfigService);

    // Dynamic dataset from Service
    private allServices = computed(() => this.config.services());

    // Signal State Management
    categories = ['All', 'Manicures', 'Pedicures', 'Enhancements'];
    activeCategory = signal<string>('All');

    // Reactive Computed Signal
    filteredServices = computed(() => {
        const active = this.activeCategory();
        const services = this.allServices();

        if (active === 'All') {
            return services;
        }
        return services.filter(s => s.category === active);
    });

    setCategory(category: string) {
        this.activeCategory.set(category);
    }
}
