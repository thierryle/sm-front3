import {Injectable} from "@angular/core";
import {DanceClassWithTeachersDto, RoomDto} from "sm-swagger-client";
import {CodeLabel, daysOfWeek} from "@/services/referentiel-service";
import {LocalTime} from "@/pages/common/local-time";

export interface DanceClassesOfADayByRoom {
    day: CodeLabel;
    danceClassesByRoom: Map<string, Array<DanceClassWithTeachersDto>>;
}

export interface DanceClassesOfADayBySchool {
    dayOfWeek: string;
    danceClassesBySchool: Map<string, Array<DanceClassWithTeachersDto>>;
}

export interface DanceClassesOfADay {
    day: CodeLabel;
    danceClasses: Array<DanceClassWithTeachersDto>;
}


@Injectable({
  providedIn: 'root'
})
export class DanceClassService {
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

    extractDanceClassesByRoom(danceClasses: Array<DanceClassWithTeachersDto>, rooms: RoomDto[]): DanceClassesOfADayByRoom[] {
        const danceClassesByDay: DanceClassesOfADayByRoom[] = [];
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

    extractSchools(danceClasses: Array<DanceClassWithTeachersDto>): string[] {
        const schoolsNames: string[] = [];
        danceClasses.filter(danceClass => danceClass.school).forEach(danceClass => {
            if (!schoolsNames!.find(schoolName => schoolName === danceClass.school!.name)) {
                schoolsNames!.push(danceClass.school!.name!);
            }
        });

        schoolsNames.sort((name1, name2) => name1.localeCompare(name2));
        return schoolsNames;
    }

    extractDanceClassesBySchool(danceClasses: Array<DanceClassWithTeachersDto>, schoolsNames: string[]): DanceClassesOfADayBySchool[] {
        const danceClassesByDay: DanceClassesOfADayBySchool[] = [];
        daysOfWeek.forEach((dayOfWeek: CodeLabel) => {
            const danceClassesOfADay = danceClasses.filter((danceClass: DanceClassWithTeachersDto) => danceClass.dayOfWeek === dayOfWeek.code);
            if (danceClassesOfADay.length > 0) {
                const danceClassesBySchool: Map<string, Array<DanceClassWithTeachersDto>> = new Map();
                schoolsNames!.forEach((schoolName: string)=> {
                    const danceClassesOfASchool = danceClassesOfADay.filter((danceClass: DanceClassWithTeachersDto)=> danceClass.school!.name === schoolName);
                    if (danceClassesOfASchool.length > 0) {
                        danceClassesBySchool.set(
                            schoolName!,
                            danceClassesOfASchool.sort((danceClass1, danceClass2) => {
                                const localTime1 = new LocalTime(danceClass1.startTime!);
                                const localTime2 = new LocalTime(danceClass2.startTime!);
                                return localTime1.compareTo(localTime2);
                            })
                        );
                    }
                });
                danceClassesByDay!.push({
                    dayOfWeek: dayOfWeek.label,
                    danceClassesBySchool: danceClassesBySchool
                });
            }
        });
        return danceClassesByDay;
    }

    public extractDanceClassesByDay(danceClasses: Array<DanceClassWithTeachersDto>): Array<DanceClassesOfADay> {
        const danceClassesByDay: Array<DanceClassesOfADay> = new Array<DanceClassesOfADay>();
        daysOfWeek.forEach((dayOfWeek: CodeLabel) => {
            const danceClassesOfADay = danceClasses.filter((danceClass: DanceClassWithTeachersDto) => danceClass.dayOfWeek === dayOfWeek.code);
            if (danceClassesOfADay.length > 0) {
                danceClassesOfADay.sort((danceClass1, danceClass2) => {
                    const localTime1 = new LocalTime(danceClass1.startTime!);
                    const localTime2 = new LocalTime(danceClass2.startTime!);
                    return localTime1.compareTo(localTime2);
                });
                danceClassesByDay.push({
                    day: dayOfWeek,
                    danceClasses: danceClassesOfADay
                });
            }
        });
        return danceClassesByDay;
    }
}
