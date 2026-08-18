import {Routes} from '@angular/router';
import {Connexion} from "@/pages/booking/connexion/connexion";
import {Home} from "@/pages/home/home";
import {InfoContact} from "@/pages/auth/info-contact/info-contact";

export default [
    {
        path: '',
        component: Home,
        children: [
            {
                path: 'login',
                component: Connexion
            },
            {
                path: 'contact',
                component: InfoContact
            }
        ]
    }
] as Routes;
