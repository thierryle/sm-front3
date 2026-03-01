import { Routes } from '@angular/router';
import { AppLayout } from '@/layout/component/app.layout';
import { Dashboard } from '@/pages/dashboard/dashboard';
import { Documentation } from '@/pages/documentation/documentation';
import { Landing } from '@/pages/landing/landing';
import { Notfound } from '@/pages/notfound/notfound';
import {authGuard} from "@/security/auth-guard";
import {roleGuard} from "@/security/role-guard";

export const appRoutes: Routes = [
    {
        path: '',
        canActivate: [authGuard],
        component: AppLayout,
        children: [
            { path: '', component: Dashboard },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'documentation', component: Documentation },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') },
            {
                path: 'admin',
                canActivate: [roleGuard],
                data: {role: 'ADMIN'},
                loadChildren: () => import('./app/pages/admin/admin.routes')
            },
            {
                path: 'director',
                canActivate: [roleGuard],
                data: {role: 'DIRECTOR'},
                loadChildren: () => import('./app/pages/director/director.routes')
            }
        ]
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    {
        path: 'booking',
        loadChildren: () => import('./app/pages/booking/booking.routes')
    },
    { path: '**', redirectTo: '/notfound' }
];
