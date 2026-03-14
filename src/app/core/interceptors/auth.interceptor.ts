import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
// Note: In a real implementation, you would inject your Firebase Auth service here.
// For this scaffolding, we will simulate fetching the token.
// import { FirebaseAuthService } from '../services/firebase-auth.service';

/**
 * Intercepts all outgoing HTTP requests and automatically attaches
 * the Firebase JWT Bearer token if the user is authenticated.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    // Mock Firebase token retrieval for demonstration of architecture.
    // const authService = inject(FirebaseAuthService);
    // const token = authService.currentUser()?.token;
    const token = localStorage.getItem('firebase_token'); // Fallback mock

    if (token) {
        const clonedRequest = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        return next(clonedRequest);
    }

    // If no token exists (public user), pass the request unmodified
    return next(req);
};
