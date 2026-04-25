import {provideHttpClient, withFetch, withInterceptors} from '@angular/common/http';
import {ApplicationConfig, importProvidersFrom} from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import {
    provideRouter,
    withComponentInputBinding,
    withEnabledBlockingInitialNavigation,
    withInMemoryScrolling
} from '@angular/router';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';
import { appRoutes } from './app.routes';
import {ApiModule, Configuration, ConfigurationParameters} from 'sm-swagger-client';
import {backendInterceptor} from "@/services/backend-interceptor";
import {authInterceptor} from "@/services/auth-interceptor";
import {fr} from "primelocale/fr.json"
import {registerLocaleData} from '@angular/common';
import localeFr from '@angular/common/locales/fr';

registerLocaleData(localeFr, 'fr-FR');

const apiConfigFactory: () => Configuration = () => {
    const params: ConfigurationParameters = {
        basePath: ''
    };
    return new Configuration(params);
}

export const appConfig: ApplicationConfig = {
    providers: [
        provideRouter(appRoutes, withInMemoryScrolling({anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled'}), withEnabledBlockingInitialNavigation(), withComponentInputBinding()),
        provideHttpClient(withFetch(), withInterceptors([backendInterceptor, authInterceptor])),
        provideAnimationsAsync(),
        providePrimeNG({
            translation: fr,
            theme: {
                preset: Aura,
                options: {darkModeSelector: '.app-dark'}
            }
        }),
        importProvidersFrom(ApiModule.forRoot(apiConfigFactory)),
    ]
};
