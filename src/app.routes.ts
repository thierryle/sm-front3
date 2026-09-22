import { Routes } from '@angular/router';
import { AppLayout } from '@/layout/component/app.layout';
import { Dashboard } from '@/pages/dashboard/dashboard';
import { Documentation } from '@/pages/documentation/documentation';
import { Landing } from '@/pages/landing/landing';
import { Notfound } from '@/pages/notfound/notfound';
import {authGuard} from "@/security/auth-guard";
import {roleGuard} from "@/security/role-guard";
import {Error} from "@/pages/common/error/error";
import {Profile} from "@/pages/profile/profile";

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
            },
            {
                path: 'teacher',
                canActivate: [roleGuard],
                data: {role: 'TEACHER'},
                loadChildren: () => import('./app/pages/teacher/teacher.routes')
            },
            {
                path: 'student',
                canActivate: [roleGuard],
                data: {role: 'STUDENT'},
                loadChildren: () => import('./app/pages/student/student.routes')
            },
            {
                path: 'profile',
                component: Profile
            }
        ]
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'home', loadChildren: () => import('./app/pages/home/home.routes') },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    {
        path: 'structure',
        loadChildren: () => import('./app/pages/booking/booking.routes')
    },
    { path: 'error', component: Error },
    { path: '**', redirectTo: '/notfound' }
];
