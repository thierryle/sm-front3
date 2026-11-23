import {Component, inject, signal, Signal} from '@angular/core';
import {BaseEdit} from "@/pages/common/base-edit";
import {
    IdNameDto,
    PersonControllerService,
    PersonDto,
    PrivateSessionClassDto,
    PrivateSessionClassInstanceControllerService,
    PrivateSessionClassInstanceDto,
    PrivateSessionDto
} from "sm-swagger-client";
import {FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {PrivateSessionClassInstanceFormService} from "@/pages/service/private-session-class-instance-form-service";
import {Observable} from "rxjs";
import {map} from "rxjs/operators";
import {AutoComplete, AutoCompleteCompleteEvent} from "primeng/autocomplete";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import {DatePicker} from "primeng/datepicker";
import {InputMask} from "primeng/inputmask";
import {InputText} from "primeng/inputtext";

@Component({
    selector: 'app-edit-private-session-class-instance',
    imports: [
        AutoComplete,
        FormsModule,
        InputFrame,
        ReactiveFormsModule,
        Select,
        DatePicker,
        InputMask,
        InputText
    ],
    templateUrl: './edit-private-session-class-instance.html',
    styleUrl: './edit-private-session-class-instance.scss'
})
export class EditPrivateSessionClassInstance extends BaseEdit<PrivateSessionClassInstanceDto> {
    // privateSessionClass: Signal<PrivateSessionClassDto> = this.dialogConfig.data.privateSessionClass;
    privateSession: Signal<PrivateSessionDto> = this.dialogConfig.data.privateSession;
    privateSessionClasses: Signal<Array<PrivateSessionClassDto>> = this.dialogConfig.data.privateSessionClasses;
    date: Signal<Date> = this.dialogConfig.data.date;

    private privateSessionClassInstanceControllerService = inject(PrivateSessionClassInstanceControllerService);
    private privateSessionClassInstanceFormService = inject(PrivateSessionClassInstanceFormService);
    private personControllerService = inject(PersonControllerService);

    // Formulaire
    form: FormGroup = this.privateSessionClassInstanceFormService.new(this.date(), this.privateSession().id!, this.object());

    // students?: IdNameDto[];
    // filteredStudents: IdNameDto[] = [];
    students = signal<IdNameDto[]>([]);
    filteredStudents = signal<IdNameDto[]>([]);

    constructor() {
        super();
        this.handleValidity();

        // Elèves
        this.personControllerService.findPeopleBySchoolsForAutocomplete([this.privateSession()!.school!.id!]).subscribe((people: Array<PersonDto>) => {
            // this.students = people.map(person => ({
            //     id: person.id,
            //     name: `${person.firstName} ${person.lastName} (${person.email})`
            // }));
            // this.filteredStudents = this.students;
            const students = people.map(person => ({
                id: person.id,
                name: `${person.firstName} ${person.lastName} (${person.email})`
            }));
            this.students.set(students);
            this.filteredStudents.set(students);
        });
    }

    private handleValidity() {
        this.valid.set(this.form.valid);
        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    save(): Observable<boolean> {
        const privateSessionClassInstance: PrivateSessionClassInstanceDto = this.privateSessionClassInstanceFormService.toBean(this.form);
        if (this.object() === undefined) {
            return this.privateSessionClassInstanceControllerService.createPrivateSessionClassInstance(privateSessionClassInstance).pipe(
                map(() => true)
            );
        }
        return this.privateSessionClassInstanceControllerService.updatePrivateSessionClassInstance(privateSessionClassInstance).pipe(
            map(() => true)
        );
    }

    searchStudent(event: AutoCompleteCompleteEvent) {
        // this.filteredStudents = this.students!.filter(student => student.name!.includes(event.query));
        this.filteredStudents.set(
            this.students().filter(s => s.name!.toLowerCase().includes(event.query.toLowerCase()))
        );
    }
}
