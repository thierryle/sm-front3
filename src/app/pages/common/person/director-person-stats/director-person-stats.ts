import {Component, computed, effect, inject, signal, WritableSignal} from '@angular/core';
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {StatControllerService, StatPeriodDto} from "sm-swagger-client";
import {PersonDetailDto} from "sm-swagger-client";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";

@Component({
    selector: 'app-director-person-stats',
    imports: [
        Select,
        FormsModule
    ],
    templateUrl: './director-person-stats.html',
    styleUrl: './director-person-stats.scss',
    standalone: true
})
export class DirectorPersonStats {
    statControllerService: StatControllerService = inject(StatControllerService);

    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    object: WritableSignal<PersonDetailDto> = this.dialogConfig.data.object;

    statPeriods = signal<Array<StatPeriodDto> | undefined>(undefined);
    years = computed(() => this.statPeriods() ?
        Array.from(new Set(this.statPeriods()!.map(statPeriod => statPeriod.year!))).sort((a, b) => b - a)
        : undefined);
    selectedYear = signal<number | undefined>(undefined);
    filteredStatPeriods = computed(() => this.selectedYear() ? this.statPeriods()!.filter(statPeriod => statPeriod.year === this.selectedYear()) : undefined);

    constructor() {
        this.statControllerService.findPersonStatsInPerimeter(this.object().id!).subscribe((result: Array<StatPeriodDto>) => {
            this.statPeriods.set(result);
        });
        effect(() => {
            if (this.years() && this.years()!.length > 0) {
                this.selectedYear.set(this.years()![0]);
            }
        });
    }
}
