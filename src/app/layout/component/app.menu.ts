import {Component, computed, effect, inject, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {MenuItem, MenuItemCommandEvent} from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        @for (item of model; track $index) {
            @if (!item.separator) {
                <li app-menuitem [item]="item" [index]="$index" [root]="true"></li>
            } @else {
                <li class="menu-separator"></li>
            }
        }
    </ul> `
})
export class AppMenu implements OnInit {
    securityService: SecurityService = inject(SecurityService);
    model: MenuItem[] = [];

    constructor() {
        effect(() => {
            this.buildModel();
        });
    }

    ngOnInit() {
        this.buildModel();
    }

    private buildModel() {
        const user: UserPrincipal | null = this.securityService.getStoredUser();
        this.model = [
            {
                label: 'Espace admin',
                items: [
                    {label: 'Ecoles', icon: 'pi pi-fw pi-home', routerLink: ['/admin/schools']},
                    {label: 'Personnes', icon: 'pi pi-fw pi-users', routerLink: ['/admin/people']},
                    {label: 'Réservations', icon: 'pi pi-fw pi-book', routerLink: ['/admin/bookings']},
                    {label: 'Paniers', icon: 'pi pi-fw pi-shopping-cart', routerLink: ['/admin/carts']},
                    {label: 'Tokens', icon: 'pi pi-fw pi-file-check', routerLink: ['/admin/verification-token']},
                ],
                visible: user?.hasRole('ADMIN')
            },
            {
                label: 'Espace directeur',
                items: [
                    {label: 'Ecoles', icon: 'pi pi-fw pi-home', routerLink: ['/director/schools']},
                    {label: 'Adhérents', icon: 'pi pi-fw pi-users', routerLink: ['/director/members']},
                    {label: 'Contacts', icon: 'pi pi-fw pi-user-plus', routerLink: ['/director/contacts']},
                    {label: 'Salles', icon: 'pi pi-fw pi-map-marker', routerLink: ['/director/rooms']},
                    {label: 'Cours', icon: 'pi pi-fw pi-sparkles', routerLink: ['/director/dance-classes']},
                    {label: 'Abonnements', icon: 'pi pi-fw pi-file', routerLink: ['/director/subscriptions']},
                    {label: 'Achats', icon: 'pi pi-fw pi-credit-card', routerLink: ['/director/carts']},
                    {label: 'Evénements', icon: 'pi pi-fw pi-star', routerLink: ['/director/events']},
                    {label: 'Expirations', icon: 'pi pi-fw pi-clock', routerLink: ['/director/expirations']}
                ],
                visible: user?.hasRole('DIRECTOR')
            },
            {
                label: 'Espace professeur',
                items: [
                    {label: 'Mes cours', icon: 'pi pi-fw pi-sparkles', routerLink: ['/teacher/dance-classes']},
                    {label: 'Mes élèves', icon: 'pi pi-fw pi-users', routerLink: ['/teacher/students']},
                    {label: 'Réservations', icon: 'pi pi-fw pi-book', routerLink: ['/teacher/bookings']}
                ],
                visible: user?.hasRole('DIRECTOR')
            },
            {
                label: 'Espace élève',
                items: [
                    {label: 'Mes réservations', icon: 'pi pi-fw pi-book', routerLink: ['/student/bookings']},
                    {label: 'Mes abonnements', icon: 'pi pi-fw pi-credit-card', routerLink: ['/student/subscriptions']},
                    {label: 'Mes cours', icon: 'pi pi-fw pi-sparkles', routerLink: ['/student/dance-classes']},
                    {label: 'Evénements', icon: 'pi pi-fw pi-star', routerLink: ['/student/events']}
                ],
                visible: user?.hasRole('DIRECTOR')
            },
            {
                label: 'Home',
                items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/'] }]
            },
            {
                label: 'UI Components',
                items: [
                    { label: 'Form Layout', icon: 'pi pi-fw pi-id-card', routerLink: ['/uikit/formlayout'] },
                    { label: 'Input', icon: 'pi pi-fw pi-check-square', routerLink: ['/uikit/input'] },
                    { label: 'Button', icon: 'pi pi-fw pi-mobile', class: 'rotated-icon', routerLink: ['/uikit/button'] },
                    { label: 'Table', icon: 'pi pi-fw pi-table', routerLink: ['/uikit/table'] },
                    { label: 'List', icon: 'pi pi-fw pi-list', routerLink: ['/uikit/list'] },
                    { label: 'Tree', icon: 'pi pi-fw pi-share-alt', routerLink: ['/uikit/tree'] },
                    { label: 'Panel', icon: 'pi pi-fw pi-tablet', routerLink: ['/uikit/panel'] },
                    { label: 'Overlay', icon: 'pi pi-fw pi-clone', routerLink: ['/uikit/overlay'] },
                    { label: 'Media', icon: 'pi pi-fw pi-image', routerLink: ['/uikit/media'] },
                    { label: 'Menu', icon: 'pi pi-fw pi-bars', routerLink: ['/uikit/menu'] },
                    { label: 'Message', icon: 'pi pi-fw pi-comment', routerLink: ['/uikit/message'] },
                    { label: 'File', icon: 'pi pi-fw pi-file', routerLink: ['/uikit/file'] },
                    { label: 'Chart', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/uikit/charts'] },
                    { label: 'Timeline', icon: 'pi pi-fw pi-calendar', routerLink: ['/uikit/timeline'] },
                    { label: 'Misc', icon: 'pi pi-fw pi-circle', routerLink: ['/uikit/misc'] }
                ]
            },
            {
                label: 'Pages',
                icon: 'pi pi-fw pi-briefcase',
                routerLink: ['/pages'],
                items: [
                    {
                        label: 'Landing',
                        icon: 'pi pi-fw pi-globe',
                        routerLink: ['/landing']
                    },
                    {
                        label: 'Auth',
                        icon: 'pi pi-fw pi-user',
                        items: [
                            {
                                label: 'Login',
                                icon: 'pi pi-fw pi-sign-in',
                                routerLink: ['/auth/login']
                            },
                            {
                                label: 'Error',
                                icon: 'pi pi-fw pi-times-circle',
                                routerLink: ['/auth/error']
                            },
                            {
                                label: 'Access Denied',
                                icon: 'pi pi-fw pi-lock',
                                routerLink: ['/auth/access']
                            },
                            {
                                label: 'Logout',
                                icon: 'pi pi-fw pi-sign-out',
                                command: (event: MenuItemCommandEvent) => {
                                    this.securityService.logout();
                                },
                                routerLink: ['/auth/login']
                            },
                        ]
                    },
                    {
                        label: 'Crud',
                        icon: 'pi pi-fw pi-pencil',
                        routerLink: ['/pages/crud']
                    },
                    {
                        label: 'Not Found',
                        icon: 'pi pi-fw pi-exclamation-circle',
                        routerLink: ['/pages/notfound']
                    },
                    {
                        label: 'Empty',
                        icon: 'pi pi-fw pi-circle-off',
                        routerLink: ['/pages/empty']
                    }
                ]
            },
            {
                label: 'Hierarchy',
                items: [
                    {
                        label: 'Submenu 1',
                        icon: 'pi pi-fw pi-bookmark',
                        items: [
                            {
                                label: 'Submenu 1.1',
                                icon: 'pi pi-fw pi-bookmark',
                                items: [
                                    { label: 'Submenu 1.1.1', icon: 'pi pi-fw pi-bookmark' },
                                    { label: 'Submenu 1.1.2', icon: 'pi pi-fw pi-bookmark' },
                                    { label: 'Submenu 1.1.3', icon: 'pi pi-fw pi-bookmark' }
                                ]
                            },
                            {
                                label: 'Submenu 1.2',
                                icon: 'pi pi-fw pi-bookmark',
                                items: [{ label: 'Submenu 1.2.1', icon: 'pi pi-fw pi-bookmark' }]
                            }
                        ]
                    },
                    {
                        label: 'Submenu 2',
                        icon: 'pi pi-fw pi-bookmark',
                        items: [
                            {
                                label: 'Submenu 2.1',
                                icon: 'pi pi-fw pi-bookmark',
                                items: [
                                    { label: 'Submenu 2.1.1', icon: 'pi pi-fw pi-bookmark' },
                                    { label: 'Submenu 2.1.2', icon: 'pi pi-fw pi-bookmark' }
                                ]
                            },
                            {
                                label: 'Submenu 2.2',
                                icon: 'pi pi-fw pi-bookmark',
                                items: [{ label: 'Submenu 2.2.1', icon: 'pi pi-fw pi-bookmark' }]
                            }
                        ]
                    }
                ]
            },
            {
                label: 'Get Started',
                items: [
                    {
                        label: 'Documentation',
                        icon: 'pi pi-fw pi-book',
                        routerLink: ['/documentation']
                    },
                    {
                        label: 'View Source',
                        icon: 'pi pi-fw pi-github',
                        url: 'https://github.com/primefaces/sakai-ng',
                        target: '_blank'
                    }
                ]
            }
        ];
    }
}
