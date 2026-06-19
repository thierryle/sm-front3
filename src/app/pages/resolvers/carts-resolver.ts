import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {SchoolWithCartsDto, StripeControllerService} from "sm-swagger-client";

export const cartsResolver: ResolveFn<Array<SchoolWithCartsDto>> = (route, state) => {
    const stripeControllerService = inject(StripeControllerService);
    const year: number = new Date().getFullYear();
    return stripeControllerService.findCartsByYear(year);
};
