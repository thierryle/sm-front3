import {Component, inject, WritableSignal} from '@angular/core';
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
    statPeriods?: StatPeriodsDto;
    years?: number[];
    selectedYear?: number;

    monthlyStatPeriods?: Array<StatPeriodDto>;
    annualStatPeriod?: StatPeriodDto;

    constructor() {
        this.statControllerService.findSchoolStats(this.object().id!).subscribe((result: StatPeriodsDto) => {
            this.statPeriods = result;
            this.years = result.annualStatPeriods!.map(annualStatPeriod => annualStatPeriod.year!);
            if (this.years && this.years.length > 0) {
                this.selectedYear = this.years[0];
                this.onYearChange(this.selectedYear);
            }
        });
    }

    onYearChange(year: number) {
        this.annualStatPeriod = this.statPeriods!.annualStatPeriods!.find(annualStatPeriod => annualStatPeriod.year === year);
        this.monthlyStatPeriods = this.statPeriods!.monthlyStatPeriods!.filter(monthlyStatPeriod => monthlyStatPeriod.year === year);
    }
}
