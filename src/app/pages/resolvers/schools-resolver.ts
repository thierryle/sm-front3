import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {SchoolControllerService, SchoolDetailDto} from "sm-swagger-client";

export const schoolsResolver: ResolveFn<Array<SchoolDetailDto>> = (route, state) => {
    const schoolControllerService: SchoolControllerService = inject(SchoolControllerService);
    return schoolControllerService.findSchools();
};
