import {Component, inject} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";
import {SchoolDetailDto, PersonAndDanceClassesDto} from "sm-swagger-client";
import {Card} from "primeng/card";
import {DanceClassPipe} from "@/pipes/dance-class-pipe";

@Component({
    selector: 'app-student-dance-classes',
    imports: [
        Card,
        DanceClassPipe
    ],
    templateUrl: './student-dance-classes.html',
    styleUrl: './student-dance-classes.scss',
    standalone: true
})
export class StudentDanceClasses {
    route = inject(ActivatedRoute);
    securityService = inject(SecurityService);
    user: UserPrincipal | null = this.securityService.getStoredUser();

    userAndDanceClasses?: PersonAndDanceClassesDto;
    childrenAndDanceClasses: Array<PersonAndDanceClassesDto> = new Array<PersonAndDanceClassesDto>();

    // Resolvers
    bookableSchoolsWithAnnual: Array<SchoolDetailDto> = this.route.snapshot.data['bookableSchoolsWithAnnual'];

    constructor() {
        (this.route.snapshot.data['peopleAndDanceClasses'] as Array<PersonAndDanceClassesDto>).forEach((personAndDanceClasses: PersonAndDanceClassesDto) => {
            if (personAndDanceClasses.person!.id === this.user!.id) {
                this.userAndDanceClasses = personAndDanceClasses;
            } else {
                this.childrenAndDanceClasses.push(personAndDanceClasses);
            }
        });
    }
}
