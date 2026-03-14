import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./pages/home/home').then(m => m.Home),
        title: 'Nail Studio | Luxury Nail Salon'
    },
    {
        path: 'lookbook',
        loadComponent: () => import('./pages/lookbook/lookbook').then(m => m.Lookbook),
        title: 'Lookbook'
    },
    {
        path: 'portfolio',
        loadComponent: () => import('./pages/portfolio/portfolio').then(m => m.Portfolio),
        title: 'Portfolio'
    },
    {
        path: 'terms-conditions',
        loadComponent: () => import('./pages/legal/terms/terms').then(m => m.TermsConditions),
        title: 'Terms & Conditions'
    },
    {
        path: 'privacy-policy',
        loadComponent: () => import('./pages/legal/privacy/privacy').then(m => m.PrivacyPolicy),
        title: 'Privacy Policy'
    },
    {
        path: 'login',
        loadComponent: () => import('./pages/login/login').then(m => m.LoginPage),
        title: 'Admin Login'
    },
    {
        path: 'admin',
        loadComponent: () => import('./pages/admin/admin-layout/admin-layout').then(m => m.AdminLayoutComponent),
        canActivate: [adminGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./pages/admin/dashboard/dashboard').then(m => m.AdminDashboardComponent),
                title: 'Admin Dashboard'
            },
            {
                path: 'appointments',
                loadComponent: () => import('./pages/admin/appointments/appointments').then(m => m.AppointmentsComponent),
                title: 'Admin Appointments'
            },
            {
                path: 'content',
                loadComponent: () => import('./pages/admin/content-editor/content-editor').then(m => m.ContentEditorComponent),
                title: 'Admin Content Editor'
            },
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            }
        ]
    },
    {
        path: '**',
        redirectTo: ''
    }
];
