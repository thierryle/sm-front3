import {Component, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig} from "primeng/dynamicdialog";
import {DanceClassControllerService, DanceClassStatsDto, DanceClassWithTeachersDto} from "sm-swagger-client";
import {DecimalPipe} from "@angular/common";

@Component({
    selector: 'app-dance-class-stats',
    imports: [
        DecimalPipe
    ],
    standalone: true,
    templateUrl: './dance-class-stats.html',
    styleUrl: './dance-class-stats.scss',
})
export class DanceClassStats {
    private dialogConfig = inject(DynamicDialogConfig);
    private danceClassControllerService = inject(DanceClassControllerService);

    danceClass: WritableSignal<DanceClassWithTeachersDto> = this.dialogConfig.data.object;
    stats?: DanceClassStatsDto;

    constructor() {
        this.danceClassControllerService.getDanceClassStats(this.danceClass().id!).subscribe(stats => {
            this.stats = stats;
        });
    }
}
