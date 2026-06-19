import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {ClassInstanceControllerService, SchoolWithBookingsDto} from "sm-swagger-client";

export const bookingsResolver: ResolveFn<Array<SchoolWithBookingsDto>> = (route, state) => {
    const classInstanceControllerService = inject(ClassInstanceControllerService);
    return classInstanceControllerService.findAllBooked();
};
