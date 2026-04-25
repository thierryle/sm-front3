import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {ClassInstanceControllerService, ClassInstanceDto} from "sm-swagger-client";

export const classInstancesResolver: ResolveFn<Array<ClassInstanceDto>> = (route, state) => {
    const classInstanceControllerService = inject(ClassInstanceControllerService);
    return classInstanceControllerService.findClassInstancesBooked();
};
