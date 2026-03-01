import {HttpInterceptorFn} from '@angular/common/http';
import {inject} from "@angular/core";
import {SecurityService} from "@/security/security-service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const securityService: SecurityService = inject(SecurityService);
    if (injectToken(req.url)) {
        const user = securityService.getStoredUser();
        if (user) {
            const newReq = req.clone({
                setHeaders: {
                    Authorization: `Bearer ${user.token}`
                },
            });
            return next(newReq);
        }
        // return securityService.checkUser().pipe(
        //     switchMap(user => {
        //         if (user) {
        //             const newReq = req.clone({
        //                 setHeaders: {
        //                     Authorization: `Bearer ${user.token}`
        //                 },
        //             });
        //             return next(newReq);
        //         }
        //         console.warn('Utilisateur non-authentifié', req.url);
        //         return next(req);
        //     })
        // )
    }
    return next(req);
};

// const noToken = (url: string) => url.startsWith('/auth/') && url !== '/auth/refresh-token' && url !== '/auth/change-password' && url !== '/auth/view-as';
const injectToken = (url: string) => !url.startsWith('/auth/') || url === '/auth/refresh-token' || url === '/auth/change-password' || url === '/auth/view-as';
