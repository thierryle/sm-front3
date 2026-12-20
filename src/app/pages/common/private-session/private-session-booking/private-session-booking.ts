import {Component, inject, input, signal} from '@angular/core';
import {
    CartDto,
    PrivateSessionClassDto,
    PrivateSessionWithTeacherAndClassesDto,
    SchoolWithPricesAndClosedDatesDto, SessionIdDto, StripeControllerService
} from "sm-swagger-client";
import {PersonPipe} from "@/pipes/person-pipe";
import {Card} from "primeng/card";
import {Button} from "primeng/button";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {PrivateSessionHours} from "@/pages/common/private-session/private-session-hours/private-session-hours";

@Component({
    selector: 'app-private-session-booking',
    imports: [
        PersonPipe,
        Card,
        Button
    ],
    providers: [DialogService],
    templateUrl: './private-session-booking.html',
    styleUrl: './private-session-booking.scss'
})
export class PrivateSessionBooking {
    private dialogService = inject(DialogService);
    private stripeControllerService = inject(StripeControllerService);

    school = input.required<SchoolWithPricesAndClosedDatesDto>();
    privateSessions = input.required<Array<PrivateSessionWithTeacherAndClassesDto>>();

    viewAvailableHours(privateSessionClass: PrivateSessionClassDto): void {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(PrivateSessionHours, {
            header: `Cours particulier`,
            data: {
                school: this.school,
                privateSessionClass: signal<PrivateSessionClassDto>(privateSessionClass),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        dialogRef?.onClose.subscribe((cartDto: CartDto | undefined) => {
            if (cartDto) {
                this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
                    console.log('URL Stripe : ' + sessionIdDto.url);
                    window.location.href = sessionIdDto.url!;
                });
            }
        });
    }
}
