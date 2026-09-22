import {CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {SchoolControllerService} from "sm-swagger-client";
import {map} from "rxjs/operators";
import {catchError, of} from "rxjs";

export const schoolRedirectGuard: CanActivateFn = (route, state) => {
    const schoolControllerService = inject(SchoolControllerService);
    const router = inject(Router);

    const schoolCode = route.paramMap.get('schoolCode')!;
    const targetPath: string = route.data['targetPath'];

    return schoolControllerService.findSchoolIdByCode(schoolCode).pipe(
        map((schoolId) => targetPath ? router.createUrlTree(['/structure', 'id', schoolId, targetPath]) : router.createUrlTree(['/structure', 'id', schoolId])),
        catchError(() => of(router.createUrlTree(['/notfound'])))
    );
};
