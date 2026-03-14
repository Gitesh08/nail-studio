import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { map, take } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

/** ⚠️  DEV ONLY – set to false before deploying to production */
const DEV_MODE = true;

/**
 * Global Admin Route Guard
 * Checks the Firebase `authState` stream. If null, blocks route traversal 
 * and immediately redirects to `/login`.
 */
export const adminGuard: CanActivateFn = (route, state): Observable<boolean> => {
    // --- DEV MODE BYPASS ---
    if (DEV_MODE) { return of(true); }
    const auth = inject(Auth, { optional: true });
    const router = inject(Router);

    if (!auth) {
        console.error('Firebase Auth not initialized. Guard rejecting navigation.');
        router.navigate(['/login']);
        // Fallback observable mapping string false
        return new Observable<boolean>(subscriber => { subscriber.next(false); subscriber.complete(); });
    }

    return authState(auth).pipe(
        take(1),
        map(user => {
            if (user) {
                return true;
            } else {
                router.navigate(['/login']);
                return false;
            }
        })
    );
};
