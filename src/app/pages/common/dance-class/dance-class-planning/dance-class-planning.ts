import {Component, effect, inject, input, signal} from '@angular/core';
import {DanceClassWithTeachersDto, RoomDto, SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {CodeLabel, daysOfWeek, SIZE_MD} from "@/services/referentiel-service";
import {LocalTime} from "@/pages/common/local-time";
import {TableModule} from "primeng/table";
import {DanceClassItem} from "@/pages/common/dance-class/dance-class-item/dance-class-item";
import {Button, ButtonDirective, ButtonLabel} from "primeng/button";
import {Ripple} from "primeng/ripple";
import {Router, RouterLink} from "@angular/router";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {Footer} from "@/pages/common/footer/footer";
import {DatesSelect} from "@/pages/common/dates-select/dates-select";
import {UserPrincipal} from "@/security/user-principal";
import {BookAction} from "@/pages/common/book-action";

interface DanceClassesOfADay {
    day: CodeLabel;
    danceClassesByRoom: Map<string, Array<DanceClassWithTeachersDto>>;
}

@Component({
    selector: 'app-dance-class-planning',
    imports: [
        TableModule,
        DanceClassItem,
        Button
    ],
    providers: [DialogService],
    templateUrl: './dance-class-planning.html',
    standalone: true,
    styleUrl: './dance-class-planning.scss'
})
export class DanceClassPlanning {
    router = inject(Router);
    dialogService = inject(DialogService);
    user = input<UserPrincipal | null>(null);
    danceClasses = input.required<Array<DanceClassWithTeachersDto>>();
    school = input.required<SchoolWithPricesAndClosedDatesDto>();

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

    book(danceClass: DanceClassWithTeachersDto) {
        const datesDialogRef: DynamicDialogRef | null = this.dialogService.open(DatesSelect, {
            data: {
                danceClass: signal<DanceClassWithTeachersDto>(danceClass),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                user: signal<UserPrincipal | null>(this.user())
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        datesDialogRef?.onClose.subscribe((bookAction: BookAction) => {
            if (bookAction) {
                if (bookAction.bookResult) {
                    // La réservation a été faite
                    this.router.navigate(['booking', this.school().id, 'result'], {state: {bookResult: bookAction.bookResult}});
                } else if (bookAction.bookList) {
                    if (this.user()) {
                        // L'utilisateur est connecté mais n'a pas assez de crédit
                        this.router.navigate(['booking', this.school().id, 'subscription'], {state: {bookList: bookAction.bookList}});
                    } else {
                        // Utilisateur non-connecté
                        this.router.navigate(['booking', this.school().id, 'connexion'], {state: {bookList: bookAction.bookList}});
                    }
                }
            }
        });
    }
}
