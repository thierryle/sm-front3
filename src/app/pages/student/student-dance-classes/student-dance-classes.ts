import {Component, effect, inject, input, signal} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";
import {PersonAndDanceClassesDto, SchoolDetailDto} from "sm-swagger-client";
import {Card} from "primeng/card";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {Button} from "primeng/button";
import {Toolbar} from "primeng/toolbar";
import {SIZE_MD, STRUCTURE_PATH} from "@/services/referentiel-service";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {SelectSchool} from "@/pages/common/school/select-school/select-school";
import {SchoolWithPricesDto} from "sm-swagger-client";
import {Subject} from "rxjs";
import {Footer} from "@/pages/common/footer/footer";
import {PersonPipe} from "@/pipes/person-pipe";

@Component({
    selector: 'app-student-dance-classes',
    imports: [
        Card,
        DanceClass2Pipe,
        Button,
        Toolbar,
        PersonPipe
    ],
    providers: [DialogService],
    templateUrl: './student-dance-classes.html',
    styleUrl: './student-dance-classes.scss',
    standalone: true
})
export class StudentDanceClasses {
    route = inject(ActivatedRoute);
    router = inject(Router);
    dialogService = inject(DialogService);
    securityService = inject(SecurityService);

    user: UserPrincipal | null = this.securityService.getStoredUser();
    userAndDanceClasses?: PersonAndDanceClassesDto;
    childrenAndDanceClasses: Array<PersonAndDanceClassesDto> = new Array<PersonAndDanceClassesDto>();

    // Resolvers
    schools = input.required<Array<SchoolDetailDto>>();
    // bookableSchoolsWithAnnual: Array<SchoolDetailDto> = this.route.snapshot.data['bookableSchoolsWithAnnual'];
    peopleAndDanceClasses = input.required<Array<PersonAndDanceClassesDto>>();

    constructor() {
        effect(() => {
            this.peopleAndDanceClasses().forEach((personAndDanceClasses: PersonAndDanceClassesDto) => {
                if (personAndDanceClasses.person!.id === this.user!.id) {
                    this.userAndDanceClasses = personAndDanceClasses;
                } else {
                    this.childrenAndDanceClasses.push(personAndDanceClasses);
                }
            });
        });
        // (this.route.snapshot.data['peopleAndDanceClasses'] as Array<PersonAndDanceClassesDto>).forEach((personAndDanceClasses: PersonAndDanceClassesDto) => {
        //     if (personAndDanceClasses.person!.id === this.user!.id) {
        //         this.userAndDanceClasses = personAndDanceClasses;
        //     } else {
        //         this.childrenAndDanceClasses.push(personAndDanceClasses);
        //     }
        // });
    }

    onRegister() {
        if (this.schools().length === 1) {
            this.router.navigate([STRUCTURE_PATH, this.schools()[0].id]);
        }

        const dialogRef: DynamicDialogRef | null = this.dialogService.open(SelectSchool, {
            header: 'Veuillez choisir une structure',
            data: {
                schools: signal<Array<SchoolWithPricesDto>>(this.schools()),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        dialogRef?.onClose.subscribe((schoolId: number | undefined) => {
            if (schoolId) {
                this.router.navigate([STRUCTURE_PATH, schoolId], {queryParams: {tab: 'ANNUAL'}});
            }
        });
    }
}
