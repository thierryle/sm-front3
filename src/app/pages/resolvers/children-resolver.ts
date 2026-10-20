import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {PersonControllerService, PersonDto} from "sm-swagger-client";

export const childrenResolver: ResolveFn<Array<PersonDto>> = (route, state) => {
    const personControllerService = inject(PersonControllerService);
    return personControllerService.findChildren();
};
