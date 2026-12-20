import {provideHttpClient, withFetch, withInterceptors} from '@angular/common/http';
import {ApplicationConfig, importProvidersFrom, LOCALE_ID, provideAppInitializer} from '@angular/core';
import {
    provideRouter,
    withComponentInputBinding,
    withEnabledBlockingInitialNavigation,
    withInMemoryScrolling,
    withRouterConfig
} from '@angular/router';
import Aura from '@primeuix/themes/aura';
import {providePrimeNG} from 'primeng/config';
import {appRoutes} from './app.routes';
import {ApiModule, Configuration, ConfigurationParameters} from 'sm-swagger-client';
import {backendInterceptor} from "@/services/backend-interceptor";
import {authInterceptor} from "@/services/auth-interceptor";
import {fr} from "primelocale/fr.json"
import {registerLocaleData} from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import {redirectLegacyHashUrl} from "./legacy-hash-redirect";
import {definePreset} from "@primeuix/themes";

registerLocaleData(localeFr, 'fr-FR');

const BluePreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: '{blue.50}',
            100: '{blue.100}',
            200: '{blue.200}',
            300: '{blue.300}',
            400: '{blue.400}',
            500: '{blue.500}',
            600: '{blue.600}',
            700: '{blue.700}',
            800: '{blue.800}',
            900: '{blue.900}',
            950: '{blue.950}'
        }
    }
});

const apiConfigFactory: () => Configuration = () => {
    const params: ConfigurationParameters = {
        basePath: ''
    };
    return new Configuration(params);
}

export const appConfig: ApplicationConfig = {
    providers: [
        {provide: LOCALE_ID, useValue: 'fr-FR'},
        provideAppInitializer(() => redirectLegacyHashUrl()),
        provideRouter(
            appRoutes,
            withInMemoryScrolling({anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled'}),
            withEnabledBlockingInitialNavigation(),
            withComponentInputBinding(),
            withRouterConfig({paramsInheritanceStrategy: 'always'})
        ),
        provideHttpClient(withFetch(), withInterceptors([backendInterceptor, authInterceptor])),
        // provideAnimationsAsync(),
        providePrimeNG({
            translation: fr,
            theme: {
                preset: BluePreset,
                options: {darkModeSelector: '.app-dark'}
            }
        }),
        importProvidersFrom(ApiModule.forRoot(apiConfigFactory))
    ]
};
