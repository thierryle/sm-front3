import {Routes} from '@angular/router';
import {AppLayout} from '@/layout/component/app.layout';
import {Notfound} from '@/pages/notfound/notfound';
import {authGuard} from "@/security/auth-guard";
import {roleGuard} from "@/security/role-guard";
import {Error} from "@/pages/common/error/error";
import {Landing} from "@/pages/landing/landing";
import {homeResolver} from "@/pages/resolvers/home-resolver";

export const appRoutes: Routes = [
    {
        path: '',
        canActivate: [authGuard],
        component: AppLayout,
        children: [
            // { path: '', component: Dashboard },
            // { path: '', component: Landing },
            {
                path: '',
                component: Landing,
                resolve: {
                    home: homeResolver
                }
            },
            {
                path: 'pages',
                loadChildren: () => import('./app/pages/pages.routes') },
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
            }
        ]
    },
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
