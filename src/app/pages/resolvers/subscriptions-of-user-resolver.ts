import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {SubscriptionControllerService, SubscriptionDto} from "sm-swagger-client";

export const subscriptionsOfUserResolver: ResolveFn<Array<SubscriptionDto>> = (route, state) => {
    const subscriptionControllerService = inject(SubscriptionControllerService);
    return subscriptionControllerService.findSubscriptionsOfUser();
};
