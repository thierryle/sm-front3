import {Injectable} from "@angular/core";
import {DanceClassWithTeachersDto, EventWithTeachersDto, PersonDto, RoomDto} from "sm-swagger-client";
import {CodeLabel, daysOfWeek} from "@/services/referentiel-service";
import {LocalTime} from "@/pages/common/local-time";

@Injectable({
  providedIn: 'root'
})
export class EventService {
    extractTeachers(events: Array<EventWithTeachersDto>): Array<PersonDto> {
        const distinctTeachers: Map<number, PersonDto> = new Map();
        events.forEach(event => {
            if (event.teachers) {
                event.teachers.forEach((teacher: PersonDto) => {
                    distinctTeachers.set(teacher.id!, teacher);
                })
            }
        });
        return Array.from(distinctTeachers.values());
    }
}
