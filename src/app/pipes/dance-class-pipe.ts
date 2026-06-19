import { Pipe, PipeTransform } from '@angular/core';
import {DanceClassDto, EventWithStudentsDto} from "sm-swagger-client";
import {formatDate} from "@angular/common";
import {daysOfWeek} from "@/services/referentiel-service";

@Pipe({
    standalone: true,
    name: 'danceClass'
})
export class DanceClassPipe implements PipeTransform {
    transform(danceClass: DanceClassDto, field: string): string {
        switch (field) {
            case 'place':
                if (danceClass.room) {
                    return danceClass.room.name!;
                }
                return danceClass.school!.address || '';
            case 'nameLevel':
                let result: string = danceClass.name;
                if (danceClass.level) {
                    result += ' ' + danceClass.level;
                }
                return result;
            case 'complete':
                let complete: string = danceClass.name;
                if (danceClass.level) {
                    complete += ' ' + danceClass.level;
                }
                // complete += ' à ' + formatDate(danceClass.startTime!, 'HH:mm', 'fr-FR');
                complete += ' le ' + daysOfWeek.find(dayOfWeek => dayOfWeek.code === danceClass.dayOfWeek)?.label.toLowerCase();
                complete += ' à ' + danceClass.startTime;
                complete += ' (' + danceClass.duration + ' mn)';
                if (danceClass.school) {
                    complete += ' chez ' + danceClass.school.name;
                } else {
                    complete += ' en cours particulier';
                }

                return complete;
        }
        return '';
    }

}
