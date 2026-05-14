import {Component, inject} from '@angular/core';
import {DialogService} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {ActivatedRoute} from "@angular/router";
import {CodeLabel, daysOfWeek} from "@/services/referentiel-service";
import {DanceClassControllerService, DanceClassWithTeachersDto} from "sm-swagger-client";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {Toolbar} from "primeng/toolbar";
import {Toast} from "primeng/toast";
import {ConfirmDialog} from "primeng/confirmdialog";
import {RadioButton} from "primeng/radiobutton";
import {FormsModule} from "@angular/forms";
import {LocalTime} from "@/pages/common/local-time";

interface DanceClass {
    schoolName?: string,
    name?: string,
    level?: string,
    dayOfWeek?: string,
    startTime?: string,
    duration?: number
}

// Une ligne du planning
interface DanceClassesOfADay {
    dayOfWeek: string;
    danceClassesBySchool: Map<string, Array<DanceClass>>;
}

@Component({
    selector: 'app-teacher-dance-classes',
    imports: [
        Button,
        TableModule,
        Toolbar,
        Toast,
        ConfirmDialog,
        RadioButton,
        FormsModule
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './teacher-dance-classes.html',
    styleUrl: './teacher-dance-classes.scss',
    standalone: true
})
export class TeacherDanceClasses {
    danceClassControllerService = inject(DanceClassControllerService);
    route = inject(ActivatedRoute);
    // dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    readonly refDaysOfWeek: CodeLabel[] = daysOfWeek;

    // Resolver
    danceClasses: Array<DanceClass> = this.toDanceClasses(this.route.snapshot.data['danceClasses']);

    viewMode: string = 'LIST';
    schoolsNames: string[] | undefined;
    danceClassesByDay: DanceClassesOfADay[] | undefined;

    constructor() {
        this.extractRoomsAndDaysOfWeek(this.danceClasses);
    }

    deleteDanceClass(danceClass: DanceClassWithTeachersDto) {
        this.confirmationService.confirm({
            message: `Voulez-vous retirer de vos cours ${danceClass.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.danceClassControllerService.deleteAsTeacher(danceClass.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.danceClassControllerService.findDanceClassesAsRole('TEACHER').subscribe(updated => {
                        this.danceClasses = this.toDanceClasses(updated);
                    });
                });
            }
        });
    }

    private toDanceClasses(danceClassesDto: Array<DanceClassWithTeachersDto>): Array<DanceClass> {
        return danceClassesDto.map((danceClassDto: DanceClassWithTeachersDto)=> ({
            schoolName: danceClassDto.school!.name,
            name: danceClassDto.name,
            level: danceClassDto.level,
            dayOfWeek: daysOfWeek.find(dayOfWeek => dayOfWeek.code === danceClassDto.dayOfWeek)?.label,
            startTime: danceClassDto.startTime,
            duration: danceClassDto.duration
        }));
    }

    /**
     * Recherche dans les cours l'ensemble des écoles et jours de cours.
     */
    private extractRoomsAndDaysOfWeek(danceClasses: Array<DanceClass>) {
        // Ecoles
        this.schoolsNames = [];
        danceClasses.forEach(danceClass => {
            if (!this.schoolsNames!.find(schoolName => schoolName === danceClass.schoolName)) {
                this.schoolsNames!.push(danceClass.schoolName!);
            }
        });
        this.schoolsNames.sort((name1, name2) => {
            if (name1 < name2) {
                return -1;
            }
            return 1;
        });

        this.danceClassesByDay = [];
        this.refDaysOfWeek.forEach((dayOfWeek: CodeLabel) => {
            const danceClassesOfADay = danceClasses.filter((danceClass: DanceClass) => danceClass.dayOfWeek === dayOfWeek.label);
            if (danceClassesOfADay.length > 0) {
                const danceClassesBySchool: Map<string, Array<DanceClass>> = new Map();
                this.schoolsNames!.forEach((schoolName: string)=> {
                    const danceClassesOfASchool = danceClassesOfADay.filter((danceClass: DanceClass)=> danceClass.schoolName === schoolName);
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
                this.danceClassesByDay!.push({
                    dayOfWeek: dayOfWeek.label,
                    danceClassesBySchool: danceClassesBySchool
                });
            }
        });
    }
}
