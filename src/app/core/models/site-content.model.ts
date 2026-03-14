export interface SiteContent {
    section_key: string;
    image_url: string;
    updated_at?: string;
}

export interface SiteContentMap {
    [key: string]: string;
}
