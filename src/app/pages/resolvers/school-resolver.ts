import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {SchoolControllerService, SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";

export const schoolResolver: ResolveFn<SchoolWithPricesAndClosedDatesDto> = (route, state) => {
    const schoolControllerService: SchoolControllerService = inject(SchoolControllerService);
    return schoolControllerService.findSchoolById(route.params['schoolId']);
};
