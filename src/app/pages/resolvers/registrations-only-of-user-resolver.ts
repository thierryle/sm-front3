import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {RegistrationOnlyDto, SubscriptionControllerService} from "sm-swagger-client";

export const registrationsOnlyOfUserResolver: ResolveFn<Array<RegistrationOnlyDto>> = (route, state) => {
    const subscriptionControllerService = inject(SubscriptionControllerService);
    return subscriptionControllerService.findRegistrationsOnlyOfUser();
};
