import {ResolveFn} from '@angular/router';
import {PrivateSessionControllerService, PrivateSessionWithTeacherAndClassesDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const privateSessionsOfSchoolResolver: ResolveFn<Array<PrivateSessionWithTeacherAndClassesDto>> = (route, state) => {
    const privateSessionControllerService: PrivateSessionControllerService = inject(PrivateSessionControllerService);
    return privateSessionControllerService.findPrivateSessionsBySchoolId(route.parent!.params['schoolId']);
};
