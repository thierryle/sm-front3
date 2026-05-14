import {Component, inject, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {
    BookResultDto,
    ClassInstanceControllerService,
    ClassInstanceWithPresencesDto,
    DanceClassWithTeachersDto,
    TeacherBookingInfoDto
} from "sm-swagger-client";
import {DanceClassPlanning} from "@/pages/common/dance-class/dance-class-planning/dance-class-planning";
import {EventPlanning} from "@/pages/common/event/event-planning/event-planning";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {Card} from "primeng/card";
import {NameLevelPipe} from "@/pipes/name-level-pipe";
import {DatePipe} from "@angular/common";
import {Button} from "primeng/button";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {ConfirmDialogModule} from "primeng/confirmdialog";
import {DialogModule} from "primeng/dialog";
import {EditDanceClass} from "@/pages/common/dance-class/edit-dance-class/edit-dance-class";
import {Subject} from "rxjs";
import {SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {AddStudent} from "@/pages/common/class-instance/add-student/add-student";

interface TabInfo {
    code: string;
    title: string;
    index: number;
}

@Component({
    selector: 'app-teacher-bookings',
    imports: [
        Tab,
        TabList,
        TabPanels,
        Tabs,
        Card,
        TabPanel,
        NameLevelPipe,
        DatePipe,
        Button,
        DialogModule,
        ConfirmDialogModule
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './teacher-bookings.html',
    styleUrl: './teacher-bookings.scss',
    standalone: true
})
export class TeacherBookings {
    route = inject(ActivatedRoute);
    classInstanceControllerService = inject(ClassInstanceControllerService);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    tabsInfos: TabInfo[] = [];

    // Resolver
    teacherBookingInfo: TeacherBookingInfoDto = this.route.snapshot.data['teacherBookingInfo'];

    constructor() {
        if (this.teacherBookingInfo.classInstances && this.teacherBookingInfo.classInstances.length > 0) {
            this.tabsInfos.push({
                code: 'CLASS_INSTANCE',
                title: 'Cours réguliers',
                index: 0
            });
        }
        if (this.teacherBookingInfo.events && this.teacherBookingInfo.events.length > 0) {
            this.tabsInfos.push({
                code: 'EVENT',
                title: 'Evénements',
                index: this.tabsInfos.length
            });
        }
    }

    cancelClassInstance(classInstance: ClassInstanceWithPresencesDto) {
        this.confirmationService.confirm({
            message: `Voulez-vous annuler le cours de ${classInstance.danceClass!.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.classInstanceControllerService.deleteClassInstance(classInstance.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'Le cours a été annulé'});
                    this.classInstanceControllerService.findTeacherBookingInfo().subscribe(updated => {
                        this.teacherBookingInfo = updated;
                    });
                });
            }
        });
    }

    addStudent(classInstance: ClassInstanceWithPresencesDto) {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(AddStudent, {
            header: 'Ajouter un élève',
            data: {
                danceClassId: signal<number | undefined>(classInstance.danceClass!.id),
                date: signal<Date | undefined>(new Date(classInstance.date!)),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        dialogRef?.onClose.subscribe((bookResult: BookResultDto | undefined) => {
            if (bookResult) {
                // this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
                // this.danceClassControllerService.findDanceClassesAsRole('DIRECTOR').subscribe(updated => {
                //     this.danceClasses = updated;
                // });
            }
        });
    }
}
