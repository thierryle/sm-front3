import { ResolveFn } from '@angular/router';
import {inject} from "@angular/core";
import {PersonControllerService, PersonDetailDto} from "sm-swagger-client";

export const contactsAsRoleResolver: ResolveFn<Array<PersonDetailDto>> = (route, state) => {
    const personControllerService: PersonControllerService = inject(PersonControllerService);
    return personControllerService.findContactsAsRole(route.data['role']);
};
