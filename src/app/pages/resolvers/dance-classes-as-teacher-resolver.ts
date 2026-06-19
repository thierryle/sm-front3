import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {DanceClassControllerService, DanceClassWithStudentsDto} from "sm-swagger-client";

export const danceClassesAsTeacherResolver: ResolveFn<Array<DanceClassWithStudentsDto>> = (route, state) => {
    const danceClassControllerService: DanceClassControllerService = inject(DanceClassControllerService);
    return danceClassControllerService.findDanceClassesAsTeacherWithStudents();
};
