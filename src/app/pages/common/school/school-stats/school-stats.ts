import {Component, computed, effect, inject, signal, WritableSignal} from '@angular/core';
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {SchoolDetailDto, StatControllerService, StatPeriodDto, StatPeriodsDto} from "sm-swagger-client";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";

@Component({
    selector: 'app-school-stats',
    imports: [
        Select,
        FormsModule
    ],
    templateUrl: './school-stats.html',
    styleUrl: './school-stats.scss',
    standalone: true
})
export class SchoolStats {
    statControllerService: StatControllerService = inject(StatControllerService);

    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    object: WritableSignal<SchoolDetailDto> = this.dialogConfig.data.object;
    statPeriods = signal<StatPeriodsDto | undefined>(undefined);
    years = computed(() => this.statPeriods() ? this.statPeriods()!.annualStatPeriods!.map(annualStatPeriod => annualStatPeriod.year!) : undefined);
    selectedYear = signal<number | undefined>(undefined);

    monthlyStatPeriods = computed(() => this.selectedYear() ? this.statPeriods()!.monthlyStatPeriods!.filter(monthlyStatPeriod => monthlyStatPeriod.year === this.selectedYear()) : undefined);
    annualStatPeriod = computed(() => this.selectedYear() ? this.statPeriods()!.annualStatPeriods!.find(annualStatPeriod => annualStatPeriod.year === this.selectedYear()) : undefined);

    constructor() {
        this.statControllerService.findSchoolStats(this.object().id!).subscribe((result: StatPeriodsDto) => {
            this.statPeriods.set(result);
        });
        effect(() => {
            if (this.years() && this.years()!.length > 0) {
                this.selectedYear.set(this.years()![0]);
            }
        });
    }
}
