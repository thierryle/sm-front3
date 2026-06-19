import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {StatControllerService, StatPeriodsDto} from "sm-swagger-client";

export const schoolStatsResolver: ResolveFn<StatPeriodsDto> = (route, state) => {
    const statControllerService: StatControllerService = inject(StatControllerService);
    return statControllerService.findSchoolStats(route.params['schoolId']);
};
