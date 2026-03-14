import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SiteContentMap } from '../models/site-content.model';

@Injectable({
    providedIn: 'root'
})
export class ContentService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/content`;

    // Global Signal Dictionary mapping section_key->image_url
    // Initialized with a safe empty object until the API returns
    public contentMap = signal<SiteContentMap>({});

    constructor() {
        // Automatically trigger the fetch when the service is instantiated
        // This allows the monolithic Home component to grab data instantly
        this.fetchContent();
    }

    /**
     * Public GET endpoint
     */
    fetchContent() {
        this.http.get<{ content: SiteContentMap }>(this.apiUrl).subscribe({
            next: (res) => this.contentMap.set(res.content),
            error: (err) => console.error('Failed to load dynamic site content:', err)
        });
    }

    /**
     * Protected PUT endpoint (Admin Only)
     * Syncs an external Cloudinary URL into the Postgres database.
     */
    updateContent(sectionKey: string, cloudinaryUrl: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/${sectionKey}`, { image_url: cloudinaryUrl }).pipe(
            tap(() => {
                // Mutate the local signal instantly upon success
                this.contentMap.update(current => ({
                    ...current,
                    [sectionKey]: cloudinaryUrl
                }));
            })
        );
    }
}
