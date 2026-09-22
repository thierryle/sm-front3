import {Pipe, PipeTransform} from '@angular/core';
import {DanceClassWithTeachersDto} from "sm-swagger-client";
import {daysOfWeek} from "@/services/referentiel-service";
import DayOfWeekEnum = DanceClassWithTeachersDto.DayOfWeekEnum;

@Pipe({
    standalone: true,
    name: 'dayOfWeek'
})
export class DayOfWeekPipe implements PipeTransform {
    transform(dayOfWeek: DayOfWeekEnum): string | undefined {
        return daysOfWeek.find(refDayOfWeek => refDayOfWeek.code === dayOfWeek)?.label
    }
}
