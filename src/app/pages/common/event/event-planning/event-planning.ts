import {Component, computed, inject, input, signal} from '@angular/core';
import {EventWithTeachersDto, PersonDto, SessionIdDto, StripeControllerService} from "sm-swagger-client";
import {EventItem} from "@/pages/common/event/event-item/event-item";
import {CardModule} from 'primeng/card';
import {FormsModule} from "@angular/forms";
import {SelectModule} from "primeng/select";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {EventDetail} from "@/pages/common/event/event-detail/event-detail";
import {FooterEventDetail} from "@/pages/common/event/footer-event-detail/footer-event-detail";
import {EventAction} from "@/pages/common/event-action";
import {Router} from "@angular/router";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";

interface Teacher {
    id: number;
    name: string;
}

@Component({
    selector: 'app-event-planning',
    imports: [
        EventItem,
        CardModule,
        SelectModule,
        FormsModule,
        InputFrame
    ],
    templateUrl: './event-planning.html',
    standalone: true,
    styleUrl: './event-planning.scss',
    providers: [DialogService]
})
export class EventPlanning {
    router = inject(Router);
    dialogService = inject(DialogService);
    stripeControllerService = inject(StripeControllerService);
    securityService = inject(SecurityService);
    // user: UserPrincipal | null = this.securityService.getStoredUser();

    user = input<UserPrincipal | null>(null);
    events = input.required<Array<EventWithTeachersDto>>();
    filteredEvents = computed(() => this.selectedTeacher() === -1 ? this.events()
        : this.events().filter(event => event.teachers && event.teachers!.find(teacher => teacher.id === this.selectedTeacher())));

    teachers = computed(() => {
        const distinctTeachers: Teacher[] = [{id: -1, name: 'Tous'}];
        this.events()!.forEach(event => {
            if (event.teachers) {
                event.teachers.forEach((teacher: PersonDto) => {
                    if (!distinctTeachers.find((current: Teacher) => current.id === teacher.id)) {
                        distinctTeachers.push({id: teacher.id!, name: teacher.firstName + ' ' + teacher.lastName});
                    }
                })
            }
        });
        return distinctTeachers;
    });
    selectedTeacher = signal<number>(-1);

    onEventSelected(event: EventWithTeachersDto) {
        const eventDialogRef: DynamicDialogRef | null = this.dialogService.open(EventDetail, {
            header: event.name,
            data: {
                event: signal<EventWithTeachersDto>(event),
                submit: new Subject<EventAction | null>(),
                valid: signal<boolean>(true),
                hasServices: signal<boolean>(false),
                user: signal<UserPrincipal | null>(this.user())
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
                    this.router.navigate(['booking', event.school!.id, 'result'], {state: {userState: eventAction.userState}});
                } else if (eventAction.cart) {
                    // Le paiement a été préparée
                    if (this.user()) {
                        this.stripeControllerService.createSession(eventAction.cart).subscribe((sessionIdDto: SessionIdDto) => {
                            console.log('URL Stripe : ' + sessionIdDto.url);
                            window.location.href = sessionIdDto.url!;
                        });
                    } else {
                        this.router.navigate(['booking', event.school!.id, 'connexion'], {state: {cart: eventAction.cart}});
                    }
                } else if (eventAction.event) {
                    // Utilisateur pas connecté
                    this.router.navigate(['booking', event.school!.id, 'connexion'], {state: {event: eventAction.event}});
                }
            }
        });

        // eventDialogRef?.onClose.subscribe((userState: UserStateEnum | undefined) => {
        //     if (userState) {
        //         this.router.navigate(['booking', event.school!.id, 'result'], {state: {userState: userState}});
        //     }
        // });
    }
}
