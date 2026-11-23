import {ResolveFn} from '@angular/router';
import {PrivateSessionControllerService, PrivateSessionDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const privateSessionsResolver: ResolveFn<Array<PrivateSessionDto>> = (route, state) => {
    const privateSessionControllerService: PrivateSessionControllerService = inject(PrivateSessionControllerService);
    return privateSessionControllerService.findPrivateSessionsOfTeacher();
};
