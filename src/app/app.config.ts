import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

// ── Firebase config ──────────────────────────────────────────────────────────
// Replace placeholder values with your real Firebase project credentials.
// While placeholders are present the app uses the DEV_MODE dummy login
// (admin@nailstudio.com / admin123) and Firebase SDK is NOT initialized,
// preventing the 400 "API key not valid" error in the console.
const FIREBASE_API_KEY = 'PASTE_REAL_KEY_HERE';   // ← replace this
const FIREBASE_CONFIG = {
  projectId: 'nail-studio-dev',
  appId: '1:123456789:web:abcdef123456',
  apiKey: FIREBASE_API_KEY,
  authDomain: 'nail-studio-dev.firebaseapp.com',
};
// ─────────────────────────────────────────────────────────────────────────────

// Only register Firebase providers when a real key is configured.
// This is detected by checking that the key doesn't contain placeholder text.
const isFirebaseConfigured =
  FIREBASE_API_KEY.length > 20 &&
  !FIREBASE_API_KEY.includes('PASTE_REAL');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAnimationsAsync(),
    provideHttpClient(withInterceptors([authInterceptor])),

    // Firebase — only active when real credentials are present
    ...(isFirebaseConfigured ? [
      provideFirebaseApp(() => initializeApp(FIREBASE_CONFIG)),
      provideAuth(() => getAuth()),
    ] : []),

    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })
    )
  ],
};
