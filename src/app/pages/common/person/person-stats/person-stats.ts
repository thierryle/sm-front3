import {Component, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {PersonDto, StatControllerService} from "sm-swagger-client";
import {StatDto} from "sm-swagger-client";
import {DatePipe} from "@angular/common";

@Component({
    selector: 'app-person-stats',
    imports: [
        DatePipe
    ],
    templateUrl: './person-stats.html',
    styleUrl: './person-stats.scss',
    standalone: true
})
export class PersonStats {
    statControllerService: StatControllerService = inject(StatControllerService);

    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    object: WritableSignal<PersonDto> = this.dialogConfig.data.object;

    purchaseStats?: Array<StatDto>;
    bookingStats?: Array<StatDto>;

    constructor() {
        this.statControllerService.findPersonStats(this.object()!.id!).subscribe((stats: Array<StatDto>) => {
            this.purchaseStats = stats.filter(stat => stat.statType === 'CARD_PURCHASE' || stat.statType === 'REGISTRATION_PURCHASE' || stat.statType === 'REPLAY_PURCHASE' || stat.statType === 'REGISTRATION_ONLY_PURCHASE');
            this.bookingStats = stats.filter(stat => stat.statType === 'DANCE_CLASS_BOOKING' || stat.statType === 'EVENT_BOOKING');
        });
    }
}
