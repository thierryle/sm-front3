import {ResolveFn} from '@angular/router';
import {PrivateSessionClassControllerService, PrivateSessionClassDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const privateSessionClassesResolver: ResolveFn<Array<PrivateSessionClassDto>> = (route, state) => {
    const privateSessionClassControllerService: PrivateSessionClassControllerService = inject(PrivateSessionClassControllerService);
    return privateSessionClassControllerService.findPrivateSessionClassesByTeacher();
};
