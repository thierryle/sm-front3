import {Component, inject} from '@angular/core';
import {ActivatedRoute, RouterLink, RouterOutlet} from "@angular/router";
import {ButtonDirective, ButtonLabel} from "primeng/button";
import {Ripple} from "primeng/ripple";
import {StyleClass} from "primeng/styleclass";
import {AppFloatingConfigurator} from "@/layout/component/app.floatingconfigurator";
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";
import {SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {Image} from "primeng/image";
import {Step, StepList, Stepper} from "primeng/stepper";

@Component({
    selector: 'app-booking',
    imports: [
        RouterOutlet,
        ButtonDirective,
        Ripple,
        RouterLink,
        StyleClass,
        AppFloatingConfigurator,
        ButtonLabel,
        Image,
        Stepper,
        StepList,
        Step
    ],
    templateUrl: './booking.html',
    standalone: true,
    styleUrl: './booking.scss'
})
export class Booking {
    securityService: SecurityService = inject(SecurityService);
    route: ActivatedRoute = inject(ActivatedRoute);

    user: UserPrincipal | null = this.securityService.getStoredUser();
    school: SchoolWithPricesAndClosedDatesDto = this.route.snapshot.data['school'];
}
