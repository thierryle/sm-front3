import {ResolveFn} from '@angular/router';
import {PrivateSessionClassInstanceControllerService, PrivateSessionClassInstanceDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const privateSessionClassInstancesResolver: ResolveFn<Array<PrivateSessionClassInstanceDto>> = (route, state) => {
    const privateSessionClassInstanceControllerService: PrivateSessionClassInstanceControllerService = inject(PrivateSessionClassInstanceControllerService);
    return privateSessionClassInstanceControllerService.findPrivateSessionClassInstances();
};
