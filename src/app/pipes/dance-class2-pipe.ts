import {Pipe, PipeTransform} from '@angular/core';
import {DanceClassDto, DanceClassWithTeachersDto} from "sm-swagger-client";
import {daysOfWeek} from "@/services/referentiel-service";

@Pipe({
    standalone: true,
    name: 'danceClass2'
})
export class DanceClass2Pipe implements PipeTransform {
    private readonly lf = new Intl.ListFormat('fr');

    transform(danceClass: DanceClassDto | DanceClassWithTeachersDto, format: string): string {
        return format.replace(
            /\b(name|level|place|duration|dayOfWeek|startTime|school|teachers|at)\b/g,
            (keyword) => this.getValue(keyword, danceClass)
        );
    }

    private getValue(keyword: string, danceClass: DanceClassDto | DanceClassWithTeachersDto): string {
        switch (keyword) {
            case 'name':
                return danceClass.name;
            case 'level':
                return danceClass.level ?? '';
            case 'place':
                return this.getPlace(danceClass);
            case 'duration':
                return danceClass.duration ? this.getDurationAsString(danceClass.duration) : '';
            case 'dayOfWeek':
                return this.getDayOfWeek(danceClass);
            case 'startTime':
                return danceClass.startTime ?? '';
            case 'school':
                return danceClass.school?.name ?? '';
            case 'teachers':
                return this.getTeachers(danceClass);
            case 'at':
                return danceClass.school?.name ? `chez ${danceClass.school.name}` : 'en cours particulier';
            default:
                return '';
        }
    }

    private getPlace(danceClass: DanceClassDto): string {
        return danceClass.room?.name
            ?? danceClass.school?.address
            ?? '';
    }

    private getDayOfWeek(danceClass: DanceClassDto): string {
        return daysOfWeek.find(day => day.code === danceClass.dayOfWeek)?.label.toLowerCase() ?? '';
    }

    private getTeachers(danceClass: DanceClassDto | DanceClassWithTeachersDto): string {
        if (!('teachers' in danceClass) || !danceClass.teachers?.length) {
            return '-';
        }
        return this.lf.format(danceClass.teachers.map(teacher => `${teacher.firstName} ${teacher.lastName}`));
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
