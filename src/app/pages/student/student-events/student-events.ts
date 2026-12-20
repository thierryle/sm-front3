import {Component, computed, inject, input, linkedSignal, signal} from '@angular/core';
import {EventPlanning} from "@/pages/common/event/event-planning/event-planning";
import {ActivatedRoute} from "@angular/router";
import {EventControllerService, EventWithTeachersDto, PersonDto, SchoolWithPricesDto} from "sm-swagger-client";
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";
import {Card} from "primeng/card";
import {PersonPipe} from "@/pipes/person-pipe";
import {Select} from "primeng/select";
import {Toolbar} from "primeng/toolbar";
import {FormsModule} from "@angular/forms";
import {EventService} from "@/services/event.service";

@Component({
    selector: 'app-student-events',
    imports: [
        EventPlanning,
        Card,
        PersonPipe,
        Select,
        Toolbar,
        FormsModule
    ],
    templateUrl: './student-events.html',
    styleUrl: './student-events.scss',
    standalone: true
})
export class StudentEvents {
    private route = inject(ActivatedRoute);
    private securityService = inject(SecurityService);
    private eventControllerService = inject(EventControllerService);
    private eventService = inject(EventService);

    // Resolvers
    objectsInput = input.required<Array<EventWithTeachersDto>>({alias: 'objects'});
    objects = linkedSignal(() => this.objectsInput());
    schools = input.required<Array<SchoolWithPricesDto>>();

    teachers = computed(() => this.eventService.extractTeachers(this.objects()));
    selectedTeacher = signal<PersonDto | null>(null);
    selectedSchool = signal<SchoolWithPricesDto | null>(null);

    filteredObjects = computed(() => this.filterObjects(this.objects(), this.selectedSchool(), this.selectedTeacher()));

    user: UserPrincipal | null = this.securityService.getStoredUser();

    refresh() {
        this.eventControllerService.findFutureEvents().subscribe((result: Array<EventWithTeachersDto>)=> {
           this.objects.set(result);
        });
    }

    private filterObjects(events: Array<EventWithTeachersDto>, selectedSchool: SchoolWithPricesDto | null, selectedTeacher: PersonDto | null): Array<EventWithTeachersDto> {
        return events.filter(event => (selectedSchool === null || event.school!.id === selectedSchool.id)
            && (selectedTeacher === null || event.teachers?.some(teacher => teacher.id === selectedTeacher.id)));
    }
}
