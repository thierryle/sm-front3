import {ResolveFn} from '@angular/router';
import {SchoolControllerService, SchoolWithPricesDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const schoolsAsRoleResolver: ResolveFn<Array<SchoolWithPricesDto>> = (route, state) => {
    const schoolControllerService: SchoolControllerService = inject(SchoolControllerService);
    return schoolControllerService.findSchoolsAsRole(route.data['role']);
};
