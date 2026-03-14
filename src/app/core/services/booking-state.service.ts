import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class BookingStateService {
    isModalOpen = signal<boolean>(false);

    open() {
        this.isModalOpen.set(true);
    }

    close() {
        this.isModalOpen.set(false);
    }

    toggle() {
        this.isModalOpen.update(state => !state);
    }
}
