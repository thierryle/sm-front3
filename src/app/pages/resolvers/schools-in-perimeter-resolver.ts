import {ResolveFn} from '@angular/router';
import {SchoolControllerService, SchoolWithPricesDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const schoolsInPerimeterResolver: ResolveFn<Array<SchoolWithPricesDto>> = (route, state) => {
    const schoolControllerService: SchoolControllerService = inject(SchoolControllerService);
    return schoolControllerService.findSchoolsInPerimeter();
};
