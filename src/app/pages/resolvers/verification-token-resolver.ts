import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {VerificationTokenControllerService, VerificationTokenDto} from "sm-swagger-client";

export const verificationTokenResolver: ResolveFn<Array<VerificationTokenDto>> = (route, state) => {
    const verificationTokenControllerService = inject(VerificationTokenControllerService);
    return verificationTokenControllerService.findVerificationTokens();
};
