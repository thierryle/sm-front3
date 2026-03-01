import { CanActivateFn } from '@angular/router';
import {SecurityService} from "@/security/security-service";
import {inject} from "@angular/core";
import {UserPrincipal} from "@/security/user-principal";

export const roleGuard: CanActivateFn = (route, state) => {
    const role: string = route.data['role'];
    const securityService: SecurityService = inject(SecurityService);

    const user: UserPrincipal | null = securityService.getStoredUser();
    return user !== null && user.hasRole(role);
};
