import {Pipe, PipeTransform} from '@angular/core';
import {DanceClassDto, DanceClassWithTeachersDto} from "sm-swagger-client";
import {daysOfWeek} from "@/services/referentiel-service";

@Pipe({
    standalone: true,
    name: 'danceClass'
})
export class DanceClassPipe implements PipeTransform {
    transform(danceClass: DanceClassDto | DanceClassWithTeachersDto, field: string): string {
        const lf = new Intl.ListFormat('fr');
        switch (field) {
            case 'place':
                if (danceClass.room) {
                    return danceClass.room.name!;
                }
                return danceClass.school!.address || '';
            case 'nameLevel':
                let nameLevel: string = danceClass.name;
                if (danceClass.level) {
                    nameLevel += ' ' + danceClass.level;
                }
                return nameLevel;
            case 'nameLevelPlace':
                let nameLevelPlace: string = danceClass.name;
                if (danceClass.level) {
                    nameLevelPlace += ' ' + danceClass.level;
                }
                if (danceClass.room) {
                    nameLevelPlace += ' ' + danceClass.room.name;
                }
                return nameLevelPlace;
            case 'complete':
                let complete: string = danceClass.name;
                if (danceClass.level) {
                    complete += ' ' + danceClass.level;
                }
                complete += ' le ' + daysOfWeek.find(dayOfWeek => dayOfWeek.code === danceClass.dayOfWeek)?.label.toLowerCase();
                complete += ' à ' + danceClass.startTime;
                complete += ' (' + this.getDurationAsString(danceClass.duration!) + ')';
                if (danceClass.school) {
                    complete += ' chez ' + danceClass.school.name;
                } else {
                    complete += ' en cours particulier';
                }

                return complete;
            case 'planning':
                const danceClassWithTeachers = danceClass as DanceClassWithTeachersDto;
                let planning: string = danceClassWithTeachers.startTime!;
                planning += ' : ' + danceClassWithTeachers.name;
                if (danceClassWithTeachers.level) {
                    planning += ' ' + danceClassWithTeachers.level;
                }
                planning += ' (' + this.getDurationAsString(danceClassWithTeachers.duration!) + ')';
                if (danceClassWithTeachers.teachers && danceClassWithTeachers.teachers.length > 0) {
                    planning +=  ' avec ' + lf.format(danceClassWithTeachers.teachers!.map(teacher => teacher.firstName + ' ' + teacher.lastName));
                }

                return planning;
            case 'summary':
                const danceClassWithTeachers2 = danceClass as DanceClassWithTeachersDto;
                let summary: string = danceClassWithTeachers2.name;
                if (danceClassWithTeachers2.level) {
                    summary += ' ' + danceClassWithTeachers2.level;
                }
                summary += ' le ' + daysOfWeek.find(dayOfWeek => dayOfWeek.code === danceClass.dayOfWeek)?.label.toLowerCase();
                summary += ' à ' + danceClassWithTeachers2.startTime;
                summary += ' (' + this.getDurationAsString(danceClassWithTeachers2.duration!) + ')';
                if (danceClassWithTeachers2.teachers && danceClassWithTeachers2.teachers.length > 0) {
                    summary +=  ' avec ' + lf.format(danceClassWithTeachers2.teachers!.map(teacher => teacher.firstName + ' ' + teacher.lastName));
                }

                return summary;
        }
        return '';
    }

    private getDurationAsString(duration: number): string {
        if (duration < 60) {
            return `${duration}mn`;
        }
        const hours: number = Math.floor(duration / 60);
        const minutes: number = duration % 60;
        if (minutes === 0) {
            return `${hours}h`;
        }
        return `${hours}h${minutes.toString().padStart(2, '0')}`;
    }
}
