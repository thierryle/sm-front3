import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {DanceClassControllerService, PersonAndDanceClassesDto} from "sm-swagger-client";

export const danceClassesByFamilyResolver: ResolveFn<Array<PersonAndDanceClassesDto>> = (route, state) => {
    const danceClassControllerService: DanceClassControllerService = inject(DanceClassControllerService);
    return danceClassControllerService.findDanceClassesByFamily();
};
