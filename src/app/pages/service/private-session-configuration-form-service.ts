import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {PrivateSessionDto, PrivateSessionOpeningHourDto} from "sm-swagger-client";
import {CodeLabel, daysOfWeek} from "@/services/referentiel-service";

@Injectable({
  providedIn: 'root'
})
export class PrivateSessionConfigurationFormService {
    private formBuilder = inject(FormBuilder);

    new(schoolId: number, privateSession?: PrivateSessionDto): FormGroup {
        const dayFormArray: FormGroup[] = [];
        daysOfWeek.forEach(dayOfWeek => {
            const openingHoursOfADay: Array<PrivateSessionOpeningHourDto> = privateSession && privateSession.openingHours ?
                privateSession.openingHours!.filter(openingHour => openingHour.dayOfWeek === dayOfWeek.code) : [];
            dayFormArray.push(this.newDayForm(dayOfWeek, openingHoursOfADay));
        });

        return this.formBuilder.group({
            id: privateSession?.id,
            schoolId: schoolId,
            days: this.formBuilder.array(dayFormArray)
        });
    }

    private newDayForm(dayOfWeek: CodeLabel, openingHoursOfADay: Array<PrivateSessionOpeningHourDto>): FormGroup {
        const formArray: FormGroup[] = openingHoursOfADay.map(openingHour => this.newOpeningHourForm(openingHour.dayOfWeek!, openingHour));
        return this.formBuilder.group({
            dayOfWeek: dayOfWeek,
            openingHours: this.formBuilder.array(formArray)
        });
    }

    newOpeningHourForm(dayOfWeekCode: string, openingHour?: PrivateSessionOpeningHourDto): FormGroup {
        return this.formBuilder.group({
            id: openingHour?.id,
            dayOfWeek: dayOfWeekCode,
            openingTime: [openingHour?.openingTime, Validators.required],
            closingTime: [openingHour?.closingTime, Validators.required]
        });
    }

    toBean(form: FormGroup): PrivateSessionDto {
        const openingHours: Array<PrivateSessionOpeningHourDto> = new Array<PrivateSessionOpeningHourDto>();
        form.get('days')?.value.forEach((day: any) => {
            day.openingHours.forEach((openingHour: any) => {
                openingHours.push({
                    id: openingHour.id,
                    dayOfWeek: openingHour.dayOfWeek,
                    openingTime: openingHour.openingTime,
                    closingTime: openingHour.closingTime
                });
            });
        })
        return {
            id: form.get('id')?.value,
            school: {
                id: form.get('schoolId')!.value,
            },
            openingHours: openingHours
        }
    }

    updateId(form: FormGroup, id: number) {
        form.get('id')?.patchValue(id, {onlySelf:true, emitEvent:false});
    }
}
