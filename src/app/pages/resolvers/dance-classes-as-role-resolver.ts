import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {DanceClassControllerService, DanceClassWithTeachersDto} from "sm-swagger-client";

export const danceClassesAsRoleResolver: ResolveFn<Array<DanceClassWithTeachersDto>> = (route, state) => {
    const danceClassControllerService: DanceClassControllerService = inject(DanceClassControllerService);
    return danceClassControllerService.findDanceClassesAsRole(route.data['role']);
};
