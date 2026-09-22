import {Injectable} from "@angular/core";
import {DanceClassWithTeachersDto, RoomDto} from "sm-swagger-client";
import {CodeLabel, daysOfWeek} from "@/services/referentiel-service";
import {LocalTime} from "@/pages/common/local-time";

export interface DanceClassesOfADay {
    day: CodeLabel;
    danceClassesByRoom: Map<string, Array<DanceClassWithTeachersDto>>;
}

@Injectable({
  providedIn: 'root'
})
export class UtilService {
    extractRooms(danceClasses: Array<DanceClassWithTeachersDto>): RoomDto[] {
        const rooms: RoomDto[] = [];
        danceClasses.forEach(danceClass => {
            if (!danceClass.room) {
                danceClass.room = {id: -1, name: ''};
            }
            if (!rooms!.find(room => room.id === danceClass.room!.id)) {
                rooms!.push(danceClass.room);
            }
        });
        rooms.sort((room1, room2) => {
            if (!room1.name || room1.name === '') {
                return -1;
            }
            if (!room2.name || room2.name === '') {
                return -1;
            }
            if (room1.name < room2.name) {
                return -1;
            }
            return 1;
        });
        return rooms;
    }

    extractDaysOfWeek(danceClasses: Array<DanceClassWithTeachersDto>, rooms: RoomDto[]): DanceClassesOfADay[] {
        const danceClassesByDay: DanceClassesOfADay[] = [];
        daysOfWeek.forEach((dayOfWeek: CodeLabel) => {
            const danceClassesOfADay = danceClasses.filter((danceClass: DanceClassWithTeachersDto) => danceClass.dayOfWeek === dayOfWeek.code);
            if (danceClassesOfADay.length > 0) {
                const danceClassesByRoom: Map<string, Array<DanceClassWithTeachersDto>> = new Map();
                rooms!.forEach((room: RoomDto)=> {
                    const danceClassesOfARoom = danceClassesOfADay.filter((danceClass: DanceClassWithTeachersDto)=> danceClass.room!.id === room.id);
                    if (danceClassesOfARoom.length > 0) {
                        danceClassesByRoom.set(
                            room.name!,
                            danceClassesOfARoom.sort((danceClass1, danceClass2) => {
                                const localTime1 = new LocalTime(danceClass1.startTime!);
                                const localTime2 = new LocalTime(danceClass2.startTime!);
                                return localTime1.compareTo(localTime2);
                            })
                        );
                    }
                });
                danceClassesByDay!.push({
                    day: dayOfWeek,
                    danceClassesByRoom: danceClassesByRoom
                });
            }
        });
        return danceClassesByDay;
    }
}
