import {ResolveFn} from '@angular/router';
import {UserPrincipal} from "@/security/user-principal";
import {SecurityService} from "@/security/security-service";
import {inject} from "@angular/core";

export const userResolver: ResolveFn<UserPrincipal | null> = (route, state) => {
    const securityService: SecurityService = inject(SecurityService);
    return securityService.getStoredUser();
};
