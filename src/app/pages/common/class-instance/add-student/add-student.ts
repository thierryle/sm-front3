import {Component, inject, WritableSignal} from '@angular/core';
import {
    BookClassInstanceDto,
    BookResultDto,
    ClassInstanceControllerService,
    DanceClassControllerService,
    DanceClassWithTeachersDto,
    IdNameDto,
    PersonControllerService,
    PersonDetailDto
} from "sm-swagger-client";
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {Subject} from "rxjs";
import {map} from "rxjs/operators";
import {formatDate} from "@angular/common";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import {AutoCompleteCompleteEvent, AutoCompleteModule} from 'primeng/autocomplete';
import {Checkbox} from "primeng/checkbox";
import {DanceClassPipe} from "@/pipes/dance-class-pipe";

interface DateWrapper {
    label: string;
    value: Date;
}

@Component({
    selector: 'app-add-student',
    imports: [
        InputFrame,
        ReactiveFormsModule,
        AutoCompleteModule,
        Select,
        Checkbox
    ],
    providers: [DanceClassPipe],
    templateUrl: './add-student.html',
    styleUrl: './add-student.scss',
    standalone: true
})
export class AddStudent {
    classInstanceControllerService = inject(ClassInstanceControllerService);
    danceClassControllerService = inject(DanceClassControllerService);
    personControllerService = inject(PersonControllerService);
    danceClassPipe = inject(DanceClassPipe);

    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    danceClassId: WritableSignal<number | undefined> = this.dialogConfig.data.danceClassId;
    date: WritableSignal<Date | undefined> = this.dialogConfig.data.date;

    // Validité du bouton de validation (dans le footer)
    valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    form: FormGroup;
    formBuilder = inject(FormBuilder);
    submitted: boolean = false;
    danceClassDates: DateWrapper[] | undefined;
    danceClasses: IdNameDto[] | undefined;
    students: IdNameDto[] | undefined;
    filteredStudents: IdNameDto[] | undefined;

    constructor() {
        // Le submit est envoyé depuis le footer
        const submit: Subject<boolean> = this.dialogConfig.data.submit;
        submit.subscribe((save: boolean) => {
            if (save) {
                this.submitted = true;
                this.classInstanceControllerService.bookClassInstance(this.toBean()).subscribe((bookResult: BookResultDto)=> {
                    this.dialogRef.close(bookResult);
                });
            } else {
                this.dialogRef.close();
            }
        });

        // Futures dates
        if (this.danceClassId()) {
            this.findFutureDates();
        }

        // Cours
        this.danceClassControllerService.findDanceClassesAsRole('TEACHER').subscribe((danceClasses: Array<DanceClassWithTeachersDto>) => {
            this.danceClasses = danceClasses.map(danceClass => ({
                id: danceClass.id,
                name: this.danceClassPipe.transform(danceClass, 'nameLevel')
            }));
        });

        // Elèves
        this.personControllerService.findPeopleAsRole('TEACHER').subscribe((people: Array<PersonDetailDto>) => {
            this.students = people.map(person => ({
                id: person.id,
                name: `${person.firstName} ${person.lastName} (${person.email})`
            }));
            this.filteredStudents = this.students;
        });

        this.form = this.formBuilder.group({
            danceClassId: [this.danceClassId(), Validators.required],
            date: [this.date(), Validators.required],
            studentId: [null, Validators.required],
            charge: false
        });
        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    findFutureDates() {
        this.danceClassControllerService.findFutureDates(this.danceClassId()!).pipe(
            map((datesAsString: Array<string>) => datesAsString.map(dateAsString => {
                const date = new Date(dateAsString);
                return {
                    label: formatDate(date, 'dd/MM/yyyy', 'fr-FR'),
                    value: date
                } as DateWrapper
            }))
        ).subscribe(dates => {
            this.danceClassDates = dates;
        });
    }

    searchStudent(event: AutoCompleteCompleteEvent) {
        this.filteredStudents = this.students!.filter(student => student.name!.includes(event.query));
    }

    private toBean(): BookClassInstanceDto {
        return {
            danceClassId: this.danceClassId()!,
            danceClassDate: this.form.get('date')!.value,
            studentId: this.form.get('studentId')!.value,
            charge: this.form.get('charge')!.value
        };
    }
}
