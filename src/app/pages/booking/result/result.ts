import {Component, inject} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {CartDto, EventWithTeachersDto, SessionIdDto, StripeControllerService} from "sm-swagger-client";
import {Card} from "primeng/card";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;
import {Button} from "primeng/button";
import {Message} from "primeng/message";

@Component({
    selector: 'app-result',
    imports: [
        Card,
        Button,
        Message
    ],
    templateUrl: './result.html',
    standalone: true,
    styleUrl: './result.scss'
})
export class Result {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private stripeControllerService = inject(StripeControllerService);

    cart: CartDto | undefined = this.route.snapshot.data['cart'];
    sessionId: string | undefined = this.route.snapshot.params['sessionId'];
    validationSuccess: boolean = false;
    userState: UserStateEnum | undefined;

    constructor() {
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
