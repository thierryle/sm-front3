import {Component, computed, inject, signal} from '@angular/core';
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
import {DayOfWeekPipe} from "@/pipes/day-of-week-pipe";

// Une ligne du planning
interface DanceClassesOfADay {
    dayOfWeek: string;
    danceClassesBySchool: Map<string, Array<DanceClassWithTeachersDto>>;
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
        FormsModule,
        DayOfWeekPipe
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './teacher-dance-classes.html',
    styleUrl: './teacher-dance-classes.scss',
    standalone: true
})
export class TeacherDanceClasses {
    private danceClassControllerService = inject(DanceClassControllerService);
    private route = inject(ActivatedRoute);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);

    // Resolver
    danceClasses = signal<Array<DanceClassWithTeachersDto>>(this.route.snapshot.data['danceClasses']);
    // danceClasses = toSignal(this.route.data.pipe(map(data => data['danceClasses'] as Array<DanceClassWithTeachersDto>)));

    schoolsNames = computed(() => this.extractSchools(this.danceClasses()));
    danceClassesByDay = computed(() => this.extractDanceClassesByDay(this.danceClasses(), this.schoolsNames()));

    viewMode: string = 'LIST';

    deleteDanceClass(danceClass: DanceClassWithTeachersDto) {
        this.confirmationService.confirm({
            message: `Voulez-vous retirer de vos cours ${danceClass.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.danceClassControllerService.deleteAsTeacher(danceClass.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.danceClassControllerService.findDanceClassesAsRole('TEACHER').subscribe(updated => {
                        this.danceClasses.set(updated);
                    });
                });
            }
        });
    }

    private extractSchools(danceClasses: Array<DanceClassWithTeachersDto>): string[] {
        const schoolsNames: string[] = [];
        danceClasses.filter(danceClass => danceClass.school).forEach(danceClass => {
            if (!schoolsNames!.find(schoolName => schoolName === danceClass.school!.name)) {
                schoolsNames!.push(danceClass.school!.name!);
            }
        });

        schoolsNames.sort((name1, name2) => name1.localeCompare(name2));
        return schoolsNames;
    }

    private extractDanceClassesByDay(danceClasses: Array<DanceClassWithTeachersDto>, schoolsNames: string[]): DanceClassesOfADay[] {
        const danceClassesByDay: DanceClassesOfADay[] = [];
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
}
