import {Component, inject} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {BookResultDto, CartDto, EventWithTeachersDto, SessionIdDto, StripeControllerService} from "sm-swagger-client";
import {Card} from "primeng/card";
import {Message} from "primeng/message";
import {ButtonLabel, ButtonModule} from "primeng/button";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;
import {STRUCTURE_PATH} from "@/services/referentiel-service";

@Component({
    selector: 'app-result',
    imports: [
        Card,
        Message,
        RouterLink,
        ButtonLabel,
        ButtonModule
    ],
    templateUrl: './result.html',
    standalone: true,
    styleUrl: './result.scss'
})
export class Result {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private stripeControllerService = inject(StripeControllerService);

    protected readonly structurePath = STRUCTURE_PATH;

    // Resolvers
    cart: CartDto | undefined = this.route.snapshot.data['cart'];
    sessionId: string | undefined = this.route.snapshot.params['sessionId'];

    schoolId: number | undefined;
    validationSuccess: boolean = false;
    userState: UserStateEnum | undefined;
    bookResult: BookResultDto | undefined;

    constructor() {
        this.route.parent!.params.subscribe(params => {
            this.schoolId = params['schoolId'];
        });

        if (this.sessionId) {
            // On vient du paiement Stripe
            const sessionIdDto: SessionIdDto = {
                id: this.sessionId!,
                cartId: this.cart!.id
            }
            this.stripeControllerService.validateSession(sessionIdDto).subscribe(() => {
                console.log('Validation OK');
                this.validationSuccess = true;
            });
        } else {
            // On vient de la réservation d'événement ou d'un cours
            this.userState = this.router.currentNavigation()?.extras?.state?.['userState'];
            this.bookResult = this.router.currentNavigation()?.extras?.state?.['bookResult'];
        }
    }
}
