import {Component, inject, signal, WritableSignal} from '@angular/core';
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {
    CartDto,
    DayAndHoursDto,
    PrivateSessionClassControllerService,
    PrivateSessionClassDto,
    SchoolWithPricesAndClosedDatesDto
} from "sm-swagger-client";
import {Subject} from "rxjs";
import {DatePipe} from "@angular/common";
import {Button} from "primeng/button";
import {DateUtil} from "@/services/date-util";
import {Accordion, AccordionContent, AccordionHeader, AccordionPanel} from "primeng/accordion";
import {addWeeks} from "date-fns/addWeeks";
import {STRUCTURE_PATH} from "@/services/referentiel-service";

@Component({
    selector: 'app-private-session-hours',
    imports: [
        DatePipe,
        Button,
        Accordion,
        AccordionPanel,
        AccordionHeader,
        AccordionContent
    ],
    templateUrl: './private-session-hours.html',
    styleUrl: './private-session-hours.scss'
})
export class PrivateSessionHours {
    private dialogRef = inject(DynamicDialogRef);
    private dialogConfig = inject(DynamicDialogConfig);
    private privateSessionClassControllerService = inject(PrivateSessionClassControllerService);
    private dateUtil = inject(DateUtil);

    school: WritableSignal<SchoolWithPricesAndClosedDatesDto> = this.dialogConfig.data.school;
    privateSessionClass: WritableSignal<PrivateSessionClassDto> = this.dialogConfig.data.privateSessionClass;
    valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    currentStart?: string;
    currentEnd?: string;
    availableHours = signal<Array<DayAndHoursDto> | undefined>(undefined);
    selectedDateAndTime?: Date;

    constructor() {
        const today: Date = new Date();
        this.currentStart = this.dateUtil.getDateAndTime(today);
        this.currentEnd = this.dateUtil.getDateAndTime(addWeeks(today, 1));
        // this.currentEnd = this.dateUtil.getDateAndTime(endOfWeek(today, {weekStartsOn: 1}), '23:59');
        this.privateSessionClassControllerService.findAvailableHoursGroupByDay(this.privateSessionClass().id!, this.currentStart, this.currentEnd).subscribe((dates: Array<DayAndHoursDto>) => {
            this.availableHours.set(dates);
        });

        // Le submit est envoyé depuis le footer
        const submit: Subject<boolean> = this.dialogConfig.data.submit;
        submit.subscribe((save: boolean) => {
            if (save) {
                this.dialogRef.close(this.preparePayment());
            } else {
                this.dialogRef.close();
            }
        });
    }

    selectHour(pDay: string, hour: string) {
        const tokens = hour.split(':');
        const day = new Date(pDay);
        day.setHours(parseInt(tokens[0], 10), parseInt(tokens[1], 10));
        // console.log('day', day);
        this.selectedDateAndTime = day;
        this.valid.set(true);
    }

    private preparePayment(): CartDto {
        return {
            school: {
                id: this.school().id
            },
            type: 'PRIVATE_SESSION',
            cartItems: [{
                objectId: this.privateSessionClass().id,
                name: this.privateSessionClass().name,
                date: this.dateUtil.getDateAndTime(this.selectedDateAndTime!)
            }],
            successUrl: `/${STRUCTURE_PATH}/${this.school().id}/result/{CART_ID}/{SESSION_ID}`,
            cancelUrl: `/${STRUCTURE_PATH}/${this.school().id}`
        };
    }
}
