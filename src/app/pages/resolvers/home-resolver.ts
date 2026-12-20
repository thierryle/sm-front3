import {ResolveFn} from '@angular/router';
import {inject} from "@angular/core";
import {HomeControllerService, HomeDto} from "sm-swagger-client";

export const homeResolver: ResolveFn<HomeDto> = (route, state) => {
    const homeControllerService = inject(HomeControllerService);
    return homeControllerService.home1();
};
