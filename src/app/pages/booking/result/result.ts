import {Component, inject, input, numberAttribute, OnInit, signal} from '@angular/core';
import {RouterLink} from "@angular/router";
import {
    BookingInfoDto,
    BookResultDto,
    CartDto, ClassInstanceControllerService,
    EventWithTeachersDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {Card} from "primeng/card";
import {Message} from "primeng/message";
import {ButtonLabel, ButtonModule} from "primeng/button";
import {STRUCTURE_PATH} from "@/services/referentiel-service";
import {UserPrincipal} from "@/security/user-principal";
import {SecurityService} from "@/security/security-service";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {DatePipe} from "@angular/common";
import {SubscriptionTypePipe} from "@/pipes/subscription-type-pipe";

@Component({
    selector: 'app-result',
    imports: [
        Card,
        Message,
        RouterLink,
        ButtonLabel,
        ButtonModule,
        DanceClass2Pipe,
        DatePipe,
        SubscriptionTypePipe
    ],
    templateUrl: './result.html',
    standalone: true,
    styleUrl: './result.scss'
})
export class Result implements OnInit {
    // Resolver et path param parent
    user = input.required<UserPrincipal | null>();
    schoolId = input.required({transform: numberAttribute});

    // Resolver et path param
    cart = input<CartDto>();
    sessionId = input<string>();

    private stripeControllerService = inject(StripeControllerService);
    private securityService = inject(SecurityService);
    private classInstanceControllerService = inject(ClassInstanceControllerService);

    readonly structurePath = STRUCTURE_PATH;

    validationSuccess: boolean = false;
    userState?: UserStateEnum;
    bookResult?: BookResultDto;
    bookingInfo = signal<BookingInfoDto | undefined>(undefined);

    ngOnInit(): void {
        if (this.sessionId()) {
            // On vient du paiement Stripe
            const sessionIdDto: SessionIdDto = {
                id: this.sessionId()!,
                cartId: this.cart()!.id
            }
            this.stripeControllerService.validateSession(sessionIdDto).subscribe(() => {
                console.log('Validation OK');
                this.validationSuccess = true;
                this.securityService.refreshToken().subscribe(() => {
                    console.log('Refresh OK');
                });
                this.classInstanceControllerService.findBookingInfo().subscribe(result => {
                    this.bookingInfo.set(result);
                })
            });
        } else {
            // On vient de la réservation d'événement ou d'un cours
            this.userState = history.state?.['userState'];
            this.bookResult = history.state?.['bookResult'];

            this.classInstanceControllerService.findBookingInfo().subscribe(result => {
                this.bookingInfo.set(result);
            })
        }
    }
}
