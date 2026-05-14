import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {ClassInstanceControllerService, TeacherBookingInfoDto} from "sm-swagger-client";

export const teacherBookingInfoResolver: ResolveFn<TeacherBookingInfoDto> = (route, state) => {
    const classInstanceControllerService = inject(ClassInstanceControllerService);
    return classInstanceControllerService.findTeacherBookingInfo();
};
