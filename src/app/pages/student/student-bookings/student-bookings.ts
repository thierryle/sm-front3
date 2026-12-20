import {Component, inject, input, linkedSignal, signal} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {ClassInstanceControllerService, ClassInstanceDto} from "sm-swagger-client";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {DatePipe} from "@angular/common";
import {ConfirmationService, MessageService} from "primeng/api";
import {ConfirmDialogModule} from "primeng/confirmdialog";
import {Toolbar} from "primeng/toolbar";
import {SchoolWithPricesDto} from "../../../../../projects/sm-swagger-client/src";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {SIZE_MD, STRUCTURE_PATH} from "@/services/referentiel-service";
import {SelectSchool} from "@/pages/common/school/select-school/select-school";
import {Subject} from "rxjs";
import {Footer} from "@/pages/common/footer/footer";
import {BaseList2} from "@/pages/common/base-list2";

@Component({
    selector: 'app-student-bookings',
    imports: [
        Button,
        TableModule,
        DatePipe,
        ConfirmDialogModule,
        Toolbar
    ],
    providers: [ConfirmationService, DialogService, MessageService],
    templateUrl: './student-bookings.html',
    styleUrl: './student-bookings.scss',
    standalone: true
})
export class StudentBookings extends BaseList2<ClassInstanceDto>{
    private router = inject(Router);
    private classInstanceControllerService = inject(ClassInstanceControllerService);

    private today: Date = new Date();

    deleteBooking(classInstance: ClassInstanceDto) {
        if (this.isToday(classInstance.date!)) {
            return;
        }
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir vous désinscrire du cours de ${classInstance.danceClass!.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.classInstanceControllerService.unsubscribeClassInstance(classInstance.id!).subscribe(deleted => {
                    if (deleted) {
                        this.refresh();
                    }
                });
            }
        });
    }

    onBook() {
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
                this.router.navigate([STRUCTURE_PATH, schoolId]);
            }
        });
    }

    isToday(pDate: string) {
        const date: Date = new Date(pDate);
        return date.getDate() === this.today.getDate() && date.getMonth() === this.today.getMonth() && date.getFullYear() === this.today.getFullYear();
    }

    private refresh() {
        this.classInstanceControllerService.findClassInstancesBooked().subscribe((result: Array<ClassInstanceDto>)=> {
            this.objects.set(result);
        });
    }
}
