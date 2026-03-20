import {Component, inject} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {CartDto, EventWithTeachersDto, SessionIdDto, StripeControllerService} from "sm-swagger-client";
import {Card} from "primeng/card";
import {Message} from "primeng/message";
import {ButtonLabel, ButtonModule} from "primeng/button";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;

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

    // Resolvers
    cart: CartDto | undefined = this.route.snapshot.data['cart'];
    sessionId: string | undefined = this.route.snapshot.params['sessionId'];

    schoolId: number | undefined;
    validationSuccess: boolean = false;
    userState: UserStateEnum | undefined;

    constructor() {
        this.route.parent!.params.subscribe(params => {
            this.schoolId = params['schoolId'];
        });

        if (this.sessionId) {
            const sessionIdDto: SessionIdDto = {
                id: this.sessionId!,
                cartId: this.cart!.id
            }
            this.stripeControllerService.validateSession(sessionIdDto).subscribe(() => {
                console.log('Validation OK');
                this.validationSuccess = true;
            });
        } else {
            this.userState = this.router.getCurrentNavigation()?.extras?.state?.['userState'];
        }
    }
}
