import {Component, inject, input} from '@angular/core';
import {ActivatedRoute, RouterLink, RouterOutlet} from "@angular/router";
import {ButtonDirective, ButtonLabel} from "primeng/button";
import {Ripple} from "primeng/ripple";
import {StyleClass} from "primeng/styleclass";
import {AppFloatingConfigurator} from "@/layout/component/app.floatingconfigurator";
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";
import {SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {Image} from "primeng/image";
import {LayoutService} from "@/layout/service/layout.service";
import {ProgressSpinner} from "primeng/progressspinner";
import {STRUCTURE_PATH} from "@/services/referentiel-service";

@Component({
    selector: 'app-booking',
    imports: [
        RouterOutlet,
        ButtonDirective,
        Ripple,
        RouterLink,
        AppFloatingConfigurator,
        ButtonLabel,
        Image,
        ProgressSpinner
    ],
    templateUrl: './booking.html',
    standalone: true,
    styleUrl: './booking.scss'
})
export class Booking {
    protected readonly structurePath = STRUCTURE_PATH;

    route: ActivatedRoute = inject(ActivatedRoute);
    layoutService: LayoutService = inject(LayoutService);

    // Resolvers
    user  = input.required<UserPrincipal | null>();
    school = input.required<SchoolWithPricesAndClosedDatesDto>();
}
