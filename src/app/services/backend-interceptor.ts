import {HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {environment} from "../../environments/environment";
import {inject} from "@angular/core";
import {Router} from "@angular/router";
import {catchError, finalize, throwError} from "rxjs";
import {LayoutService} from "@/layout/service/layout.service";

export const backendInterceptor: HttpInterceptorFn = (req, next) => {
    const router: Router = inject(Router);
    const layoutService = inject(LayoutService);

    if (!isBackendUrl(req.url)) {
        return next(req);
    }
    layoutService.layoutState.update((prev) => ({...prev, loading: true}));
    const newReq = req.clone({url: `${environment.backendUrl}${req.url}`});
    return next(newReq).pipe(
        catchError((error: HttpErrorResponse) => {
            // Renvoi des erreurs vers une page d'erreur, sauf pour les erreurs de sécurité qui sont traitées au niveau des composants
            if (!newReq.url.includes('/auth/')) {
                let errorMessage = null;
                if (error.error instanceof ErrorEvent) {
                    // Client-side error
                    errorMessage = `Error: ${error.error.message}`;
                } else {
                    // Server-side error
                    errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
                }
                router.navigate(['error'], {state: {errorMessage: errorMessage}});
            }
            return throwError(() => error);
        }),
        finalize(() => {
            layoutService.layoutState.update((prev) => ({...prev, loading: false}));
        })
    );
};

const isBackendUrl = (url: string): boolean => {
    const absolutePattern = /^https?:\/\//i;
    return (!absolutePattern.test(url) && !url.startsWith('assets/'));
}

// const loading = (url: string): boolean => {
//     return !url.includes('email');
// }

// const isAbsoluteUrl = (url: string) => {
//     const absolutePattern = /^https?:\/\//i;
//     return absolutePattern.test(url);
// }
//
// const prepareUrl = (url: string) => {
//     const backendUrl: string = environment.backendUrl;
//     return isAbsoluteUrl(url) ? url : `${backendUrl}${url}`;
// }
