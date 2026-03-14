import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

// PrimeNG UI
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

// Firebase Auth
import { Auth, signInWithEmailAndPassword, sendPasswordResetEmail } from '@angular/fire/auth';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        CardModule,
        InputTextModule,
        ToastModule
    ],
    providers: [MessageService],
    templateUrl: './login.html',
    styleUrl: './login.scss'
})
export class LoginPage {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private messageService = inject(MessageService);
    private auth = inject(Auth, { optional: true });

    // State Signals
    isForgotPasswordView = signal<boolean>(false);
    isLoading = signal<boolean>(false);

    // Forms
    loginForm: FormGroup;
    resetForm: FormGroup;

    constructor() {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required]
        });

        this.resetForm = this.fb.group({
            resetEmail: ['', [Validators.required, Validators.email]]
        });
    }

    toggleView() {
        this.isForgotPasswordView.set(!this.isForgotPasswordView());
        // Reset forms when switching views
        this.loginForm.reset();
        this.resetForm.reset();
    }

    async onLogin() {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.isLoading.set(true);
        const { email, password } = this.loginForm.value;

        // ⚠️  DEV ONLY – dummy credentials for local testing. Remove before production.
        const DEV_EMAIL = 'admin@vnailed.com';
        const DEV_PASSWORD = 'admin123';
        if (email === DEV_EMAIL && password === DEV_PASSWORD) {
            localStorage.setItem('firebase_token', 'dev-token-local');
            this.messageService.add({ severity: 'success', summary: 'Dev Mode', detail: 'Signed in with dummy credentials.' });
            setTimeout(() => {
                this.router.navigate(['/admin/dashboard']);
            }, 800);
            return;
        }

        // Real Firebase sign-in
        if (!this.auth) {
            this.isLoading.set(false);
            this.messageService.add({ severity: 'error', summary: 'System Error', detail: 'Firebase Auth is not initialized. Check environment.' });
            return;
        }

        try {
            const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
            const token = await userCredential.user.getIdToken();
            localStorage.setItem('firebase_token', token);

            this.messageService.add({ severity: 'success', summary: 'Welcome', detail: 'Login successful. Redirecting...' });

            setTimeout(() => {
                this.router.navigate(['/admin/dashboard']);
            }, 1000);

        } catch (error: any) {
            this.isLoading.set(false);
            let errorMsg = 'Invalid email or password.';
            if (error.code === 'auth/user-not-found') errorMsg = 'No user found with this email.';
            if (error.code === 'auth/wrong-password') errorMsg = 'Incorrect password.';
            if (error.code === 'auth/too-many-requests') errorMsg = 'Too many attempts. Try again later.';

            this.messageService.add({ severity: 'error', summary: 'Authentication Failed', detail: errorMsg });
        }
    }

    async onResetPassword() {
        if (this.resetForm.invalid || !this.auth) {
            this.resetForm.markAllAsTouched();
            return;
        }

        this.isLoading.set(true);
        const { resetEmail } = this.resetForm.value;

        try {
            await sendPasswordResetEmail(this.auth, resetEmail);
            this.isLoading.set(false);
            this.messageService.add({ severity: 'success', summary: 'Check Your Inbox', detail: 'A password reset link has been sent to your email.' });

            // Automatically toggle back to login after 3 seconds
            setTimeout(() => {
                this.toggleView();
            }, 3000);

        } catch (error: any) {
            this.isLoading.set(false);
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to send reset email. Please verify the address.' });
        }
    }
}
