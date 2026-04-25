import {Component, inject} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ClassInstanceControllerService, ClassInstanceDto} from "sm-swagger-client";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {DatePipe} from "@angular/common";
import {ConfirmationService} from "primeng/api";
import {ConfirmDialogModule} from "primeng/confirmdialog";

@Component({
    selector: 'app-student-bookings',
    imports: [
        Button,
        TableModule,
        DatePipe,
        ConfirmDialogModule
    ],
    providers: [ConfirmationService],
    templateUrl: './student-bookings.html',
    styleUrl: './student-bookings.scss',
    standalone: true
})
export class StudentBookings {
    route = inject(ActivatedRoute);
    classInstanceControllerService = inject(ClassInstanceControllerService);
    confirmationService = inject(ConfirmationService);
    today: Date = new Date();

    // Resolvers
    classInstances: Array<ClassInstanceDto> = this.route.snapshot.data['classInstances'];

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
                        this.classInstances = this.classInstances.filter(current => current.id !== classInstance.id);
                    }
                });
            }
        });
    }

    private isToday(pDate: string) {
        const date: Date = new Date(pDate);
        return date.getDate() === this.today.getDate() && date.getMonth() === this.today.getMonth() && date.getFullYear() === this.today.getFullYear();
    }
}
