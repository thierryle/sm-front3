import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {SchoolControllerService, SchoolDetailDto} from "sm-swagger-client";

export const bookableSchoolsWithAnnualResolver: ResolveFn<Array<SchoolDetailDto>> = (route, state) => {
    const schoolControllerService = inject(SchoolControllerService);
    return schoolControllerService.findBookableSchoolsWithAnnualDanceClasses();
};
