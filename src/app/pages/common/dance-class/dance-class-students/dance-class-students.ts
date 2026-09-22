import {Component, inject, signal, WritableSignal} from '@angular/core';
import {DynamicDialogConfig} from "primeng/dynamicdialog";
import {
    DanceClassControllerService,
    DanceClassWithStudentsDto,
    DanceClassWithTeachersDto,
    IdNameDto,
    PersonControllerService,
    PersonDto
} from "sm-swagger-client";
import {ConfirmationService} from "primeng/api";
import {TableModule} from "primeng/table";
import {Button} from "primeng/button";
import {ConfirmDialog} from "primeng/confirmdialog";
import {toObservable} from "@angular/core/rxjs-interop";
import {debounceTime, switchMap} from "rxjs";
import {filter} from "rxjs/operators";
import {AutoComplete, AutoCompleteCompleteEvent, AutoCompleteSelectEvent} from "primeng/autocomplete";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {InputFrame} from "@/pages/common/input-frame/input-frame";

@Component({
    selector: 'app-dance-class-students',
    imports: [
        TableModule,
        Button,
        ConfirmDialog,
        AutoComplete,
        FormsModule,
        InputFrame,
        ReactiveFormsModule
    ],
    providers: [ConfirmationService],
    templateUrl: './dance-class-students.html',
    styleUrl: './dance-class-students.scss',
    standalone: true
})
export class DanceClassStudents {
    private dialogConfig = inject(DynamicDialogConfig);
    private danceClassControllerService = inject(DanceClassControllerService);
    private personControllerService = inject(PersonControllerService);
    private confirmationService = inject(ConfirmationService);

    danceClass: WritableSignal<DanceClassWithTeachersDto> = this.dialogConfig.data.object;
    danceClassWithStudents?: DanceClassWithStudentsDto;

    filteredStudents: IdNameDto[] = [];
    selectedStudent: IdNameDto | null = null;
    query = signal<string>('');

    constructor() {
        this.refresh();

        toObservable(this.query).pipe(
            debounceTime(300),
            // distinctUntilChanged(),
            filter(query => query.length >= 2),
            switchMap(query =>  this.personControllerService.findPersonByToken(query))
        ).subscribe(students => {
            this.filteredStudents = students.map(student => ({id: student.id!, name: `${student.firstName} ${student.lastName} (${student.email})`}));
        });
    }

    private refresh() {
        this.danceClassControllerService.findDanceClassByIdWithStudents(this.danceClass().id!).subscribe((danceClass: DanceClassWithStudentsDto) => {
            this.danceClassWithStudents = danceClass;
        });
    }

    onDeleteStudent(student: PersonDto) {
        this.confirmationService.confirm({
            message: `Êtes-vous sûr de vouloir supprimer ${student.firstName} ${student.lastName} du cours ${this.danceClass().name} ?`,
            accept: () => {
                this.danceClassControllerService.deleteStudent(this.danceClass().id!, student.id!).subscribe(() => {
                    this.refresh();
                });
            }
        });
    }

    searchStudent(event: AutoCompleteCompleteEvent) {
        this.query.set(event.query);
    }

    onSelectStudent(event: AutoCompleteSelectEvent) {
        const selected = event.value;
        this.danceClassControllerService.addStudent(this.danceClass().id!, selected.id).subscribe(() => {
            this.selectedStudent = null;
            this.refresh();
        });
    }
}
