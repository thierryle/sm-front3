import {Component, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig} from "primeng/dynamicdialog";
import {
    EventControllerService,
    EventServRegistrationDto,
    EventWithStudentsDto,
    EventWithTeachersDto,
    RegistrationWithPersonDto
} from "sm-swagger-client";
import {CodeLabel, registrationStatuses} from "@/services/referentiel-service";
import {TableModule} from "primeng/table";

interface Registration {
    name: string;
    email: string | undefined;
    phoneNumber: string | undefined;
    status: string;
}

@Component({
    selector: 'app-event-registrations',
    imports: [
        TableModule
    ],
    templateUrl: './event-registrations.html',
    styleUrl: './event-registrations.scss',
    standalone: true
})
export class EventRegistrations {
    // dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);
    eventControllerService = inject(EventControllerService);

    // formBuilder = inject(FormBuilder);
    submitted: boolean = false;

    event: WritableSignal<EventWithTeachersDto> = this.dialogConfig.data.object;
    valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    // eventWithStudents: EventWithStudentsDto | undefined;
    registrations: Array<Registration> | undefined;
    servicesRegistrations: Array<EventServRegistrationDto> | undefined;

    readonly registrationStatuses: CodeLabel[] = registrationStatuses;

    constructor() {
        this.eventControllerService.findEventByIdWithStudents(this.event().id!).subscribe((eventWithStudents: EventWithStudentsDto) => {
            this.registrations = eventWithStudents.registrations!.map(registration => ({
                name: registration.person!.firstName + ' ' + registration.person!.lastName,
                email: registration.person!.email,
                phoneNumber: registration.person!.phoneNumber,
                status: this.getStatusLabel(registration.status!)
            }));
        });

        this.eventControllerService.findServicesRegistrationsByEventId(this.event().id!).subscribe((servicesRegistrations: Array<EventServRegistrationDto>) => {
            this.servicesRegistrations = servicesRegistrations;
        });
    }

    private getStatusLabel(status: RegistrationWithPersonDto.StatusEnum): string {
        const registrationStatus: CodeLabel | undefined = this.registrationStatuses.find(current => current.code === status);
        if (registrationStatus) {
            return registrationStatus.label;
        }
        return '';
    }
}
