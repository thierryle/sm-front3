import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {StripeControllerService, YearsDto} from "sm-swagger-client";

export const cartYearsResolver: ResolveFn<YearsDto> = (route, state) => {
    const stripeControllerService = inject(StripeControllerService);
    return stripeControllerService.findAllYears();
};
