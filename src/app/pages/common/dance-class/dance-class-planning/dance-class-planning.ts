import {Component, effect, input} from '@angular/core';
import {DanceClassWithTeachersDto, RoomDto} from "sm-swagger-client";
import {CodeLabel, daysOfWeek} from "@/services/referentiel-service";
import {LocalTime} from "@/pages/common/local-time";
import {TableModule} from "primeng/table";
import {DanceClassItem} from "@/pages/common/dance-class/dance-class-item/dance-class-item";

interface DanceClassesOfADay {
    day: CodeLabel;
    danceClassesByRoom: Map<string, Array<DanceClassWithTeachersDto>>;
}

@Component({
    selector: 'app-dance-class-planning',
    imports: [
        TableModule,
        DanceClassItem
    ],
    templateUrl: './dance-class-planning.html',
    standalone: true,
    styleUrl: './dance-class-planning.scss'
})
export class DanceClassPlanning {
    danceClasses = input.required<Array<DanceClassWithTeachersDto>>();

    readonly refDaysOfWeek: CodeLabel[] = daysOfWeek;

    rooms: RoomDto[] | undefined;
    // daysOfWeek: CodeLabel[] | undefined;
    // danceClassToBook: DanceClass;
    // danceClassReplay: DanceClass;
    // danceClassDates: Date[];
    // datesToBook: DateWrapper[];
    // showReplay: boolean = false;
    isMobile: boolean = false;

    // danceClassesByDay: Map<string, Map<string, Array<DanceClassWithTeachersDto>>> = new Map();
    danceClassesByDay: DanceClassesOfADay[] | undefined;

    constructor() {
        effect(() => {
            this.extractRoomsAndDaysOfWeek(this.danceClasses());
        });
    }

    /**
     * Recherche dans les cours l'ensemble des salles et jours de cours.
     */
    private extractRoomsAndDaysOfWeek(danceClasses: Array<DanceClassWithTeachersDto>) {
        // Salles
        this.rooms = [];
        danceClasses.forEach(danceClass => {
            if (!danceClass.room) {
                danceClass.room = {id: -1, name: ''};
            }
            if (!this.rooms!.find(room => room.id === danceClass.room!.id)) {
                this.rooms!.push(danceClass.room);
            }
        });
        this.rooms.sort((room1, room2) => {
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
        // this.rooms.unshift({id: -2, name: ''})

        // Jours de la semaine
        // this.daysOfWeek = [];
        // this.refDaysOfWeek.forEach((dayOfWeek: CodeLabel) => {
        //     if (danceClasses.some((danceClass: DanceClassWithTeachersDto) => danceClass.dayOfWeek === dayOfWeek.code)) {
        //         this.daysOfWeek!.push(dayOfWeek);
        //     }
        // });

        this.danceClassesByDay = [];
        this.refDaysOfWeek.forEach((dayOfWeek: CodeLabel) => {
            const danceClassesOfADay = danceClasses.filter((danceClass: DanceClassWithTeachersDto) => danceClass.dayOfWeek === dayOfWeek.code);
            if (danceClassesOfADay.length > 0) {
                const danceClassesByRoom: Map<string, Array<DanceClassWithTeachersDto>> = new Map();
                this.rooms!.forEach((room: RoomDto)=> {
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
                this.danceClassesByDay!.push({
                    day: dayOfWeek,
                    danceClassesByRoom: danceClassesByRoom
                });
            }
        });
    }

    display(danceClass: DanceClassWithTeachersDto): string {
        const localTime = new LocalTime(danceClass.startTime!);
        const startTime: string = localTime.toString();
        localTime.addMinutes(danceClass.duration!);
        const endTime: string = localTime.toString();
        // const teachers: string = danceClass.teachers?.map(person => (person.firstName + ' ' + person.lastName)).join(', ') || '';
        const level: string = danceClass.level ? ' ' + danceClass.level : '';
        return startTime + '-' + endTime + ' : ' + danceClass.name + level;
        // return startTime + '-' + endTime + ' : ' + danceClass.name + level  + ' (' + teachers + ')';
    }
}
