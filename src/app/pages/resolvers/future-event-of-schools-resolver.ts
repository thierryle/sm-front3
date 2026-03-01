import {ResolveFn} from '@angular/router';
import {EventControllerService, EventWithTeachersDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const futureEventOfSchoolsResolver: ResolveFn<Array<EventWithTeachersDto>> = (route, state) => {
    const eventControllerService: EventControllerService = inject(EventControllerService);
    return eventControllerService.findFutureEventsOfSchool(route.parent!.params['schoolId']);
};
