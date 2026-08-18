import { Routes } from '@angular/router';
import { Access } from './access';
import { Login } from './login';
import { Error } from './error';
import {InfoContact} from "@/pages/auth/info-contact/info-contact";

export default [
    {path: 'access', component: Access},
    {path: 'error', component: Error},
    {path: 'login', component: Login},
    {path: 'contact', component: InfoContact}
] as Routes;
