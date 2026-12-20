import {Component, inject, input, signal} from '@angular/core';
import {RegistrationOnlyDto, SchoolWithPricesDto, SubscriptionDto} from "sm-swagger-client";
import {ActivatedRoute, Router} from "@angular/router";
import {Button} from "primeng/button";
import {DatePipe} from "@angular/common";
import {TableModule} from "primeng/table";
import {Toolbar} from "primeng/toolbar";
import {SubscriptionTypePipe} from "@/pipes/subscription-type-pipe";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {SIZE_MD, STRUCTURE_PATH} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {DialogModule} from "primeng/dialog";
import {SelectSchool} from "@/pages/common/school/select-school/select-school";

@Component({
    selector: 'app-student-subscriptions',
    imports: [
        Button,
        DatePipe,
        TableModule,
        Toolbar,
        SubscriptionTypePipe,
        DialogModule
    ],
    providers: [DialogService],
    templateUrl: './student-subscriptions.html',
    styleUrl: './student-subscriptions.scss',
    standalone: true
})
export class StudentSubscriptions {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private dialogService = inject(DialogService);

    subscriptions = input.required<Array<SubscriptionDto>>();
    registrationsOnly = input.required<Array<RegistrationOnlyDto>>();
    schoolsWithRegistrationsOnly = input.required<Array<SchoolWithPricesDto>>();
    schoolsWithCards = input.required<Array<SchoolWithPricesDto>>();

    onSubscribe() {
        const dialogRef: DynamicDialogRef | null = this.openDialog(this.schoolsWithRegistrationsOnly());
        dialogRef?.onClose.subscribe((schoolId: number | undefined) => {
            if (schoolId) {
                this.router.navigate([STRUCTURE_PATH, schoolId, 'register-with-fee']);
            }
        });
    }

    onBuyCard() {
        const dialogRef: DynamicDialogRef | null = this.openDialog(this.schoolsWithCards());
        dialogRef?.onClose.subscribe((schoolId: number | undefined) => {
            if (schoolId) {
                this.router.navigate([STRUCTURE_PATH, schoolId, 'subscription']);
            }
        });
    }

    private openDialog(schools: Array<SchoolWithPricesDto>): DynamicDialogRef | null {
        return this.dialogService.open(SelectSchool, {
            header: 'Veuillez choisir une structure',
            data: {
                schools: signal<Array<SchoolWithPricesDto>>(schools),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });
    }
}
