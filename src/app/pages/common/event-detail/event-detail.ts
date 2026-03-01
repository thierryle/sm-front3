import {Component, computed, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {
    CartDto,
    EventControllerService,
    EventIdAndNbStudentsDto,
    EventWithTeachersDto,
    ImageControllerService,
    ImageDetailDto, SessionIdDto, StripeControllerService
} from "sm-swagger-client";
import {Card} from "primeng/card";
import {Button} from "primeng/button";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import {DatePipe} from "@angular/common";
import {IconFrame} from "@/pages/common/icon-frame/icon-frame";
import {EventAction} from "@/pages/common/event-action";
import {ActionEnum} from "@/services/referentiel-service";
import {loadStripe, Stripe} from "@stripe/stripe-js";

@Component({
    selector: 'app-event-detail',
    imports: [
        Card,
        Button,
        FormsModule,
        InputFrame,
        ReactiveFormsModule,
        Select,
        DatePipe,
        IconFrame
    ],
    templateUrl: './event-detail.html',
    standalone: true,
    styleUrl: './event-detail.scss'
})
export class EventDetail {
    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);
    eventControllerService = inject(EventControllerService);
    imageControllerService = inject(ImageControllerService);
    stripeControllerService = inject(StripeControllerService);

    event: WritableSignal<EventWithTeachersDto> = this.dialogConfig.data.event;
    imageData: string | undefined;

    teacherImageData = computed(() => this.event().teachers && this.event().teachers!.length > 0 ? 'data:image/png;base64,' + this.event().teachers![0].thumbnail!.data : undefined);
    // sizeMd = SIZE_MD;

    // Validité du bouton de validation (dans le footer)
    // valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    // submitted: boolean = false;

    placeDetail = computed(() => {
        if (this.event().room) {
            if (this.event().room!.address && this.event().room!.address!.startsWith("http")) {
                return "Zoom";
            }
            let builder: string = this.event().room!.name!;
            if (this.event().room!.address) {
                builder += '<br />';
                builder += this.event().room!.address;
                return builder;
            }
            if (this.event().school) {
                builder += '<br />';
                builder += this.event().school!.address;
                return builder;
            }
            return builder;
        }
        if (this.event().address) {
            return this.event().address;
        }
        if (this.event().school) {
            let builder: string = this.event().school!.name!;
            builder += '<br />';
            builder += this.event().school!.address;
            return builder;
        }
        return '';
    });

    constructor() {
        // Le submit est envoyé depuis le footer
        const submit: Subject<EventAction | null> = this.dialogConfig.data.submit;
        submit.subscribe((eventAction: EventAction | null) => {
            if (eventAction) {
                const param: EventIdAndNbStudentsDto = this.getParam(eventAction);
                switch (eventAction.action) {
                    case ActionEnum.UNSUBSCRIBE:
                        this.eventControllerService.unsubscribeEvent(this.event().id!).subscribe(() => {
                            this.dialogRef.close('AVAILABLE');
                        });
                        break;
                    case ActionEnum.WAITING_LIST:
                        this.eventControllerService.bookEvent(param).subscribe((userState: string) => {
                            this.dialogRef.close(userState);
                        });
                        break;
                    case ActionEnum.BOOK:
                        if (!this.event().price || this.event().price === 0) {
                            this.eventControllerService.bookEvent(param).subscribe((userState: string) => {
                                this.dialogRef.close(userState);
                            });
                        } else {
                            // Evénement payant
                            if (!this.event().school || !this.event().school!.stripePublicKey) {
                                // TODO Erreur
                                console.error("L'école n'a pas de clé de paiement");
                            } else {
                                this.preparePayment(eventAction);
                            }
                        }
                        break;
                }
            } else {
                this.dialogRef.close();
            }
        });

        this.imageControllerService.findImageByObjectId(undefined, this.event().id, undefined).subscribe((image: ImageDetailDto) => {
            if (image) {
                // this.loading = false;
                this.imageData = 'data:' + image.contentType + ';base64,' + image.data;
            }
        });
    }

    private preparePayment(eventAction: EventAction) {
        loadStripe(this.event().school!.stripePublicKey!).then((stripe: Stripe | null) => {
            const cardDto: CartDto = {
                school: {
                    id: this.event().school!.id,
                    name: this.event().school!.name!
                },
                subscriptionType: 'EVENT',
                type: 'SIMPLE_EVENT',
                cartItems: [{
                    objectId: this.event().id,
                    name: this.event().name,
                    optionId: eventAction.optionId,
                    quantity: eventAction.nbStudents
                }],
                successUrl: '/booking/' + this.event().school!.id + '/result/{CART_ID}/{SESSION_ID}',
                cancelUrl: '/booking/' + this.event().school!.id + '/planning'
            };
            this.stripeControllerService.createSession(cardDto).subscribe((sessionIdDto: SessionIdDto) => {
                console.log('URL Stripe : ' + sessionIdDto.url);
                window.location.href = sessionIdDto.url!;
            });
        });
    }

    private getParam(eventAction: EventAction): EventIdAndNbStudentsDto {
        return {
            eventId: this.event().id!,
            nbStudents: eventAction.nbStudents,
            optionId: eventAction.optionId
        };
    }
}
