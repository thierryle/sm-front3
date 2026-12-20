import {Component, inject, input, output, signal} from '@angular/core';
import {
    EventControllerService,
    EventServAndTimesDto,
    EventWithTeachersDto,
    SchoolWithPricesDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {EventItem} from "@/pages/common/event/event-item/event-item";
import {CardModule} from 'primeng/card';
import {FormsModule} from "@angular/forms";
import {SelectModule} from "primeng/select";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {EventDetail} from "@/pages/common/event/event-detail/event-detail";
import {FooterEventDetail} from "@/pages/common/event/footer-event-detail/footer-event-detail";
import {EventAction} from "@/pages/common/event-action";
import {Router} from "@angular/router";
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";
import {MessageService} from "primeng/api";
import {Toast} from "primeng/toast";
import {STRUCTURE_PATH} from "@/services/referentiel-service";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;

@Component({
    selector: 'app-event-planning',
    imports: [
        EventItem,
        CardModule,
        SelectModule,
        FormsModule,
        Toast
    ],
    templateUrl: './event-planning.html',
    standalone: true,
    styleUrl: './event-planning.scss',
    providers: [DialogService, MessageService]
})
export class EventPlanning {
    private router = inject(Router);
    private dialogService = inject(DialogService);
    private stripeControllerService = inject(StripeControllerService);
    private securityService = inject(SecurityService);
    private messageService = inject(MessageService);
    private eventControllerService = inject(EventControllerService);

    user = input<UserPrincipal | null>(null);
    events = input.required<Array<EventWithTeachersDto>>();
    inside = input<boolean>(false);
    schools = input<Array<SchoolWithPricesDto>>();
    registered = output();

    onEventSelected(event: EventWithTeachersDto) {
        this.eventControllerService.findServicesAndTimesByEventId(event.id!).subscribe((servicesAndTimes: Array<EventServAndTimesDto>) => {
            const eventDialogRef: DynamicDialogRef | null = this.dialogService.open(EventDetail, {
                header: event.name,
                data: {
                    event: signal<EventWithTeachersDto>(event),
                    submit: new Subject<EventAction | null>(),
                    valid: signal<boolean>(true),
                    inside: this.inside,
                    user: signal<UserPrincipal | null>(this.user()),
                    servicesAndTimes: signal<Array<EventServAndTimesDto>>(servicesAndTimes)
                },
                focusOnShow: false,
                width: '820px',
                breakpoints: {
                    '576px': '500px',
                    '768px': '720px'
                },
                templates: {
                    // header: HeaderEvent,
                    footer: FooterEventDetail
                }
            });

            eventDialogRef?.onClose.subscribe((eventAction: EventAction | undefined) => {
                if (eventAction) {
                    if (eventAction.userState) {
                        // La réservation a été faite
                        if (this.inside()) {
                            switch (eventAction.userState) {
                                case UserStateEnum.Registered:
                                    this.messageService.add({severity: 'success', summary: 'Inscription', detail: 'Vous avez bien été inscrit.'});
                                    break;
                                case UserStateEnum.WaitingList:
                                    this.messageService.add({severity: 'warn', summary: 'Inscription', detail: 'Vous êtes inscrit en liste d\'attente.'});
                                    break;
                                case UserStateEnum.Available:
                                    this.messageService.add({severity: 'info', summary: 'Inscription', detail: 'Vous avez été désinscrit.'});
                                    break;
                            }
                            this.registered.emit();
                        } else {
                            this.router.navigate([STRUCTURE_PATH, event.school!.id, 'result'], {state: {userState: eventAction.userState}});
                        }
                    } else if (eventAction.cart) {
                        // Le paiement a été préparée
                        if (this.user()) {
                            this.stripeControllerService.createSession(eventAction.cart).subscribe((sessionIdDto: SessionIdDto) => {
                                console.log('URL Stripe : ' + sessionIdDto.url);
                                window.location.href = sessionIdDto.url!;
                            });
                        } else {
                            this.router.navigate([STRUCTURE_PATH, event.school!.id, 'connexion'], {state: {cart: eventAction.cart}});
                        }
                    } else if (eventAction.event) {
                        // L'événement est gratuit et l'utilisateur n'est pas connecté
                        this.router.navigate([STRUCTURE_PATH, event.school!.id, 'connexion'], {state: {event: eventAction.event}});
                    }
                }
            });
        });
    }
}
