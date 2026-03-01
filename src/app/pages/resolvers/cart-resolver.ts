import {ResolveFn} from '@angular/router';
import {CartDto, StripeControllerService} from "sm-swagger-client";
import {inject} from "@angular/core";

export const cartResolver: ResolveFn<CartDto> = (route, state) => {
    const stripeControllerService: StripeControllerService = inject(StripeControllerService);
    return stripeControllerService.findCartById(route.params['cartId']);
};
