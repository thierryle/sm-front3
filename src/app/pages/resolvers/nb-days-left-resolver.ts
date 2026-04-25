import {ResolveFn} from '@angular/router';
import {SubscriptionControllerService} from "sm-swagger-client";
import {inject} from "@angular/core";

export const nbDaysLeftResolver: ResolveFn<number> = (route, state) => {
    const subscriptionControllerService: SubscriptionControllerService = inject(SubscriptionControllerService);
    return subscriptionControllerService.findNbDaysLeft(route.parent!.params['schoolId']);
};
