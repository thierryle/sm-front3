import { Pipe, PipeTransform } from '@angular/core';
import {EventWithStudentsDto, EventWithTeachersDto} from "sm-swagger-client";

@Pipe({
    standalone: true,
    name: 'event'
})
export class EventPipe implements PipeTransform {
    private readonly lf = new Intl.ListFormat('fr');

    transform(event: EventWithTeachersDto | EventWithStudentsDto, field: string): string {
      switch (field) {
          case 'place':
              if (event.room) {
                  return event.room.name!;
              }
              return event.address || '';
          case 'count':
              const eventWithStudents = event as EventWithStudentsDto;
              if (eventWithStudents.registrations) {
                  return eventWithStudents.registrations
                      .filter(registration => registration.status !== 'PENDING')
                      .map(registration => registration.nbStudents ? registration.nbStudents : 1)
                      .reduce((previous, current) => previous + current, 0)
                      .toString();
              }
              return '0';
          case 'teachers':
              if (!('teachers' in event) || !event.teachers?.length) {
                  return '-';
              }
              return this.lf.format(event.teachers.map(teacher => `${teacher.firstName} ${teacher.lastName}`));
      }
      return '';
    }
}
