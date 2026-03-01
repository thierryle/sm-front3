import {CanActivateFn, Router} from '@angular/router';
import {SecurityService} from "@/security/security-service";
import {inject} from "@angular/core";

export const authGuard: CanActivateFn = (route, state) => {
    const securityService: SecurityService = inject(SecurityService);
    const router: Router = inject(Router);

    const user = securityService.getStoredUser();
    if (user && user.status === 'ACTIVE') {
        return true;
    }
    router.navigate(['auth/login']);
    return false;

    // return securityService.checkUser().pipe(
    //     map(user => {
    //         if (user && user.status === 'ACTIVE') {
    //             return true;
    //         }
    //         console.warn('Redirection vers la page de login');
    //         router.navigate(['auth/login']);
    //         return false;
    //     })
    // )
};
