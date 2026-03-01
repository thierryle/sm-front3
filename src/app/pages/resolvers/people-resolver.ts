import {ResolveFn} from '@angular/router';
import {PersonControllerService, PersonDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const peopleResolver: ResolveFn<Array<PersonDto>> = (route, state) => {
    const personControllerService: PersonControllerService = inject(PersonControllerService);
    return personControllerService.findPeopleByCriteria();
};
