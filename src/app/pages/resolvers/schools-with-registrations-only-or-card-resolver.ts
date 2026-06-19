import { ResolveFn } from '@angular/router';
import {inject} from "@angular/core";
import {SchoolControllerService, SchoolWithPricesDto} from "sm-swagger-client";

export const schoolsWithRegistrationsOnlyOrCardResolver: ResolveFn<Array<SchoolWithPricesDto>> = (route, state) => {
    const schoolControllerService: SchoolControllerService = inject(SchoolControllerService);
    return schoolControllerService.findSchoolWithRegistrationOnlyOrCardInPerimeter();
};
