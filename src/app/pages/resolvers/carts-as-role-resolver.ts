import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {CartPeriodDto, StripeControllerService} from "sm-swagger-client";

export const cartsAsRoleResolver: ResolveFn<Array<CartPeriodDto>> = (route, state) => {
    const stripeControllerService: StripeControllerService = inject(StripeControllerService);
    return stripeControllerService.findCartsAsRole(route.data['role']);
};
