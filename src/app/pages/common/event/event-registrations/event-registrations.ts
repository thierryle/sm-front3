import {Component, inject, WritableSignal} from '@angular/core';
import {DialogService, DynamicDialogConfig} from "primeng/dynamicdialog";
import {
    EventControllerService,
    EventServRegistrationDto,
    EventWithStudentsDto,
    EventWithTeachersDto,
    RegistrationWithPersonDto
} from "sm-swagger-client";
import {CodeLabel, registrationStatuses} from "@/services/referentiel-service";
import {TableModule} from "primeng/table";
import {Button} from "primeng/button";
import {ConfirmationService, MessageService} from "primeng/api";
import {ConfirmDialog} from "primeng/confirmdialog";

interface Registration {
    id: number;
    name: string;
    email?: string;
    phoneNumber?: string;
    status: string;
}

@Component({
    selector: 'app-event-registrations',
    imports: [
        TableModule,
        Button,
        ConfirmDialog
    ],
    providers: [ConfirmationService],
    templateUrl: './event-registrations.html',
    styleUrl: './event-registrations.scss',
    standalone: true
})
export class EventRegistrations {
    // dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);
    eventControllerService = inject(EventControllerService);
    confirmationService = inject(ConfirmationService);

    // formBuilder = inject(FormBuilder);
    // submitted: boolean = false;

    event: WritableSignal<EventWithTeachersDto> = this.dialogConfig.data.object;
    // valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    // eventWithStudents: EventWithStudentsDto | undefined;
    registrations: Array<Registration> | undefined;
    servicesRegistrations: Array<EventServRegistrationDto> | undefined;

    readonly registrationStatuses: CodeLabel[] = registrationStatuses;

    constructor() {
        this.refresh();
    }

    private getStatusLabel(status: RegistrationWithPersonDto.StatusEnum): string {
        const registrationStatus: CodeLabel | undefined = this.registrationStatuses.find(current => current.code === status);
        if (registrationStatus) {
            return registrationStatus.label;
        }
        return '';
    }

    onDeleteStudent(registration: Registration) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir désinscrire ${registration.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.eventControllerService.deleteStudentOfEvent(this.event().id!, registration.id).subscribe(() => {
                    this.refresh();
                });
            }
        });
    }

    private refresh() {
        this.eventControllerService.findEventByIdWithStudents(this.event().id!).subscribe((eventWithStudents: EventWithStudentsDto) => {
            this.registrations = eventWithStudents.registrations!.map(registration => ({
                id: registration.person!.id!,
                name: `${registration.person!.firstName} ${registration.person!.lastName}`,
                email: registration.person!.email,
                phoneNumber: registration.person!.phoneNumber,
                status: this.getStatusLabel(registration.status!)
            }));
        });

        this.eventControllerService.findServicesRegistrationsByEventId(this.event().id!).subscribe((servicesRegistrations: Array<EventServRegistrationDto>) => {
            this.servicesRegistrations = servicesRegistrations;
        });
    }
}
