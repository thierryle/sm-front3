import { ResolveFn } from '@angular/router';
import {inject} from "@angular/core";
import {SchoolControllerService, SchoolWithPricesDto} from "sm-swagger-client";

export const schoolsWithRegistrationsOnlyResolver: ResolveFn<Array<SchoolWithPricesDto>> = (route, state) => {
    const schoolControllerService = inject(SchoolControllerService);
    return schoolControllerService.findSchoolsWithRegistrationsOnly();
};
