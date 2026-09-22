import {Component, inject, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {
    BookResultDto,
    ClassInstanceControllerService,
    ClassInstanceDto,
    ClassInstanceWithPresencesDto, EventControllerService, EventWithStudentsDto,
    NameDto,
    TeacherBookingInfoDto
} from "sm-swagger-client";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {Card} from "primeng/card";
import {DatePipe} from "@angular/common";
import {Button, ButtonDirective} from "primeng/button";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {ConfirmDialogModule} from "primeng/confirmdialog";
import {DialogModule} from "primeng/dialog";
import {Subject} from "rxjs";
import {SIZE_MD, TabInfo} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {AddStudent} from "@/pages/common/class-instance/add-student/add-student";
import {ToastModule} from "primeng/toast";
import {DeleteStudent} from "@/pages/common/class-instance/delete-student/delete-student";
import {EventPipe} from "@/pipes/event-pipe";
import {DanceClassPipe} from "@/pipes/dance-class-pipe";
import {TooltipModule} from 'primeng/tooltip';
import {Menu} from "primeng/menu";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";

@Component({
    selector: 'app-teacher-bookings',
    imports: [
        Tab,
        TabList,
        TabPanels,
        Tabs,
        Card,
        TabPanel,
        DatePipe,
        Button,
        DialogModule,
        ConfirmDialogModule,
        ToastModule,
        EventPipe,
        DanceClass2Pipe,
        TooltipModule
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './teacher-bookings.html',
    styleUrl: './teacher-bookings.scss',
    standalone: true
})
export class TeacherBookings {
    route = inject(ActivatedRoute);
    classInstanceControllerService = inject(ClassInstanceControllerService);
    eventControllerService = inject(EventControllerService);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    tabsInfos: TabInfo[] = [];

    items = [
        {
            label: 'Add New',
            icon: 'pi pi-fw pi-plus',
            command: (event: any) => {
                console.log('event', event);
            }
        },
        {
            label: 'Remove',
            icon: 'pi pi-fw pi-trash'
        }
    ];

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

    cancelEvent(event: EventWithStudentsDto) {
        this.confirmationService.confirm({
            message: `Voulez-vous annuler ${event.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.eventControllerService.deleteEventById(event.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'L\'événement a été annulé'});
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
                if (bookResult.nbBookings! > 0) {
                    this.classInstanceControllerService.findTeacherBookingInfo().subscribe((result: TeacherBookingInfoDto) => {
                        this.teacherBookingInfo = result;
                    });
                } else if (bookResult.nbAlreadyBooked! > 0) {
                    this.messageService.add({severity: 'warn', summary: 'Réservation', detail: 'L\'élève est déjà inscrit.'});
                } else if (bookResult.noMoreSubscriptions) {
                    this.messageService.add({severity: 'warn', summary: 'Réservation', detail: 'L\'élève n\'a plus d\'abonnement.'});
                }
            }
        });
    }

    onDeleteStudent(classInstance: ClassInstanceDto, student: NameDto) {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(DeleteStudent, {
            header: 'Supprimer l\'élève',
            data: {
                classInstance: signal<ClassInstanceDto>(classInstance),
                student: signal<NameDto>(student),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        dialogRef?.onClose.subscribe((removed: boolean) => {
            if (removed) {
                this.classInstanceControllerService.findTeacherBookingInfo().subscribe((result: TeacherBookingInfoDto) => {
                    this.teacherBookingInfo = result;
                });
            }
        });
    }
}
