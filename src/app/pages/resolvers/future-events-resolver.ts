import {ResolveFn} from '@angular/router';
import {EventControllerService, EventWithTeachersDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const futureEventsResolver: ResolveFn<Array<EventWithTeachersDto>> = (route, state) => {
    const eventControllerService = inject(EventControllerService);
    return eventControllerService.findFutureEvents();
};
