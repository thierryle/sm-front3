import {ResolveFn} from '@angular/router';
import {DanceClassControllerService, DanceClassWithTeachersDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const danceClassesOfSchoolResolver: ResolveFn<Array<DanceClassWithTeachersDto>> = (route, state) => {
    const danceClassControllerService: DanceClassControllerService = inject(DanceClassControllerService);
    return danceClassControllerService.findDanceClassesBySchool(route.parent!.params['schoolId']);
};
