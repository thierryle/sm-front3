import {Component, computed, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig} from "primeng/dynamicdialog";
import {ActionEnum, EditTab} from "@/services/referentiel-service";
import {Subject} from "rxjs";
import {Button} from "primeng/button";
import {EventControllerService, EventOptionDto, EventServAndTimesDto, EventWithTeachersDto} from "sm-swagger-client";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Select} from "primeng/select";
import {EventAction} from "@/pages/common/event-action";

@Component({
    selector: 'app-footer-event-detail',
    imports: [
        Button,
        ReactiveFormsModule,
        Select,
        FormsModule
    ],
    templateUrl: './footer-event-detail.html',
    standalone: true,
    styleUrl: './footer-event-detail.scss'
})
export class FooterEventDetail {
    eventControllerService = inject(EventControllerService);
    dialogConfig = inject(DynamicDialogConfig);

    event: WritableSignal<EventWithTeachersDto> = this.dialogConfig.data.event;
    valid: WritableSignal<EditTab> = this.dialogConfig.data.valid;
    submit: Subject<EventAction | null> = this.dialogConfig.data.submit;
    servicesAndTimes: WritableSignal<Array<EventServAndTimesDto>> = this.dialogConfig.data.servicesAndTimes;
    hasServices = computed(() => this.servicesAndTimes().length > 0);

    selectedNbStudents: number = 1;
    selectedOption: number | undefined;
    options: Array<{label: string, value?: number}> | undefined;

    possibleNbStudents = computed(() => {
        if (this.event().maxStudentsPerRegistration) {
            // Possibilité de s'inscrire pour plusieurs
            let maxStudentsPerRegistration: number;
            if (this.event().maxStudents) {
                // S'il y a une limite, on prend le minimum entre le nombre de places disponibles et le nombre d'inscriptions possibles par personne
                maxStudentsPerRegistration = Math.min(this.event().maxStudentsPerRegistration!, this.event().maxStudents! - this.event().registered!.length);
            } else {
                // Pas de limite
                maxStudentsPerRegistration = this.event().maxStudentsPerRegistration!;
            }
            return Array(maxStudentsPerRegistration).fill(1).map((value, index) => ({
                label: index === 0 ? 'seul' : 'pour ' + (index + 1) + ' personnes',
                value: index + 1
            }));
        }
        return undefined;
    });

    constructor() {
        this.eventControllerService.findOptionsByEventId(this.event().id!).subscribe((options: Array<EventOptionDto>) => {
            this.options = options.map(option => ({label: option.description + (option.price ? (' - ' + option.price + ' €') : ''), value: option.id!}));
            // this.options = [
            //     {label: 'sans option'},
            //     ...options.map(option => ({label: `${option.description}  - ${option.price} €`, value: option.id!}))
            // ];
        });
    }

    close() {
        this.submit.next(null);
    }

    book() {
        this.submit.next(new EventAction(ActionEnum.Book, this.selectedNbStudents, this.selectedOption));
    }

    waitingList() {
        this.submit.next(new EventAction(ActionEnum.WaitingList));
    }

    unsubscribe() {
        this.submit.next(new EventAction(ActionEnum.Unsubscribe));
    }
}
