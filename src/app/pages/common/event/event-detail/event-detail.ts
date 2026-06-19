import {Component, computed, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {
    CartDto,
    CartItemDto,
    EventControllerService,
    EventIdAndNbStudentsDto,
    EventServAndTimesDto,
    EventServTimeDto,
    EventWithTeachersDto,
    ImageControllerService,
    ImageDetailDto
} from "sm-swagger-client";
import {Card} from "primeng/card";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {DatePipe} from "@angular/common";
import {IconFrame} from "@/pages/common/icon-frame/icon-frame";
import {EventAction} from "@/pages/common/event-action";
import {ActionEnum} from "@/services/referentiel-service";
import {Checkbox, CheckboxChangeEvent} from "primeng/checkbox";
import {Router} from "@angular/router";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;
import {UserPrincipal} from "@/security/user-principal";

@Component({
    selector: 'app-event-detail',
    imports: [
        Card,
        FormsModule,
        ReactiveFormsModule,
        ReactiveFormsModule,
        DatePipe,
        IconFrame,
        Checkbox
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
    // stripeControllerService = inject(StripeControllerService);
    // securityService = inject(SecurityService);
    formBuilder = inject(FormBuilder);
    router = inject(Router);

    event: WritableSignal<EventWithTeachersDto> = this.dialogConfig.data.event;
    valid: WritableSignal<boolean> = this.dialogConfig.data.valid;
    hasServices: WritableSignal<boolean> = this.dialogConfig.data.hasServices;
    user: WritableSignal<UserPrincipal | null> = this.dialogConfig.data.user;
    inside: WritableSignal<boolean> = this.dialogConfig.data.inside;

    imageData: string | undefined;
    serviceForm: FormGroup | undefined;
    servicesAndTimes: Array<EventServAndTimesDto> | undefined;
    nbChecked: number = 0;

    teacherImageData = computed(() => this.event().teachers && this.event().teachers!.length > 0 ? 'data:image/png;base64,' + this.event().teachers![0].thumbnail!.data : undefined);
    description = computed(() => this.event().description?.replace(/\n/g, '<br />'));

    constructor() {
        // Le submit est envoyé depuis le footer
        const submit: Subject<EventAction | null> = this.dialogConfig.data.submit;
        submit.subscribe((eventAction: EventAction | null) => {
            if (eventAction) {
                const param: EventIdAndNbStudentsDto = this.getParam(eventAction);
                switch (eventAction.action) {
                    case ActionEnum.Unsubscribe:
                        this.eventControllerService.unsubscribeEvent(this.event().id!).subscribe(() => {
                            eventAction.userState = 'AVAILABLE'
                            this.dialogRef.close(eventAction);
                        });
                        break;
                    case ActionEnum.WaitingList:
                        if (this.user()) {
                            this.eventControllerService.bookEvent(param).subscribe((userState: string) => {
                                eventAction.userState = userState as UserStateEnum;
                                this.dialogRef.close(eventAction);
                            });
                        } else {
                            eventAction.event = param;
                            this.dialogRef.close(eventAction);
                        }
                        break;
                    case ActionEnum.Book:
                        if (!this.event().price || this.event().price === 0) {
                            // Evénement gratuit
                            if (this.user()) {
                                this.eventControllerService.bookEvent(param).subscribe((userState: string) => {
                                    eventAction.userState = userState as UserStateEnum;
                                    this.dialogRef.close(eventAction);
                                });
                            } else {
                                // Utilisateur pas connecté : on va sur l'écran de connexion en transmettant l'événement sélectionné
                                eventAction.event = param;
                                this.dialogRef.close(eventAction);
                            }
                        } else {
                            // Evénement payant
                            if (!this.event().school || !this.event().school!.stripePublicKey) {
                                throw new Error("L'école n'a pas de clé de paiement");
                            } else {
                                eventAction.cart = this.preparePayment(eventAction);
                                this.dialogRef.close(eventAction);
                                // const user = this.securityService.getStoredUser();
                                // if (user) {
                                //     this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
                                //         console.log('URL Stripe : ' + sessionIdDto.url);
                                //         window.location.href = sessionIdDto.url!;
                                //     });
                                // } else {
                                //     this.dialogRef.close();
                                //     this.router.navigate(['booking', this.event().school!.id, 'connexion'], {state: {cart: cartDto}});
                                // }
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
                this.imageData = 'data:' + image.contentType + ';base64,' + image.data;
            }
        });

        this.eventControllerService.findServicesAndTimesByEventId(this.event().id!).subscribe((servicesAndTimes: Array<EventServAndTimesDto>) => {
            this.servicesAndTimes = servicesAndTimes;

            if (servicesAndTimes && servicesAndTimes.length > 0) {
                this.valid.set(false);
                this.hasServices.set(true);
                const serviceFormArray: FormGroup[] = servicesAndTimes.map(serviceAndTimes => this.newServiceAndTimesForm(serviceAndTimes));
                this.serviceForm = this.formBuilder.group({
                    services: this.formBuilder.array(serviceFormArray),
                });
            }
        });

        console.log('INSIDE : ', this.inside());
    }

    private newServiceAndTimesForm(serviceAndTimes: EventServAndTimesDto): FormGroup {
        const timeFormArray: FormGroup[] = serviceAndTimes.availableTimes!.map(time => this.newTimeForm(time));
        return this.formBuilder.group({
            id: serviceAndTimes.service!.id,
            times: this.formBuilder.array(timeFormArray)
        });
    }

    private newTimeForm(time: EventServTimeDto): FormGroup {
        return this.formBuilder.group({
            id: time.id,
            checked: false
        });
    }

    private toBean(): CartItemDto[] {
        const cartItems: CartItemDto[] = [];
        this.serviceForm!.get('services')?.value.forEach((service: any) => {
            service.times.filter((time: any) => time.checked).forEach((time: any) => {
                cartItems.push({
                    objectId: service.id,
                    optionId: time.id
                });
            });
        });
        console.log('result', cartItems);
        return cartItems;
    }

    /**
     * Création du caddie pour Stripe.
     * @param eventAction
     * @private
     */
    private preparePayment(eventAction: EventAction): CartDto {
        // loadStripe(this.event().school!.stripePublicKey!).then((stripe: Stripe | null) => {
        const cartDto: CartDto = {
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
            cancelUrl: this.inside() ? '/student/events' : '/booking/' + this.event().school!.id + '/planning'
        };
        if (this.servicesAndTimes && this.servicesAndTimes.length > 0) {
            const cartItems: CartItemDto[] = this.toBean();
            cartDto.cartItems!.push(...cartItems);
        }

        return cartDto;
        // });
    }

    /**
     * Transforme les paramètres du bouton d'action en DTO pour appeler le backend.
     * @param eventAction
     * @private
     */
    private getParam(eventAction: EventAction): EventIdAndNbStudentsDto {
        return {
            eventId: this.event().id!,
            nbStudents: eventAction.nbStudents,
            optionId: eventAction.optionId
        };
    }

    /**
     * Coche ou décohe d'une checkbox.
     * Il faut au moins une checkbox de cochée pour que le bouton d'inscription soit actif.
     * @param event
     */
    toggle(event: CheckboxChangeEvent) {
        if (event.checked === true) {
            if (this.nbChecked === 0) {
                this.valid.set(true);
            }
            this.nbChecked++;
        } else {
            this.nbChecked--;
            if (this.nbChecked === 0) {
                this.valid.set(false);
            }
        }
    }
}
