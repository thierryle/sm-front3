import {Component, inject} from '@angular/core';
import {FormArray, FormGroup, ReactiveFormsModule} from "@angular/forms";
import {Observable} from "rxjs";
import {DanceClassFormService} from "@/pages/service/dance-class-form-service";
import {
    DanceClassControllerService,
    DanceClassWithTeachersDto,
    IdNameDto,
    PersonControllerService,
    PersonDto,
    RoomControllerService,
    RoomDto,
    SchoolWithPricesDto
} from "sm-swagger-client";
import {BaseEdit} from "@/pages/common/base-edit";
import {map} from "rxjs/operators";
import {Button} from "primeng/button";
import {DatePicker} from "primeng/datepicker";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputMask} from "primeng/inputmask";
import {InputNumber} from "primeng/inputnumber";
import {InputText} from "primeng/inputtext";
import {Select} from "primeng/select";
import {CodeLabel, daysOfWeek, personStatuses} from "@/services/referentiel-service";
import {Checkbox} from "primeng/checkbox";

@Component({
    selector: 'app-edit-dance-class',
    imports: [
        Button,
        DatePicker,
        InputFrame,
        InputMask,
        InputNumber,
        InputText,
        ReactiveFormsModule,
        Select,
        Checkbox
    ],
    templateUrl: './edit-dance-class.html',
    styleUrl: './edit-dance-class.scss',
    standalone: true
})
export class EditDanceClass extends BaseEdit<DanceClassWithTeachersDto> {
    roomControllerService = inject(RoomControllerService);
    personControllerService = inject(PersonControllerService);
    danceClassControllerService = inject(DanceClassControllerService);
    danceClassFormService = inject(DanceClassFormService);

    readonly daysOfWeek: CodeLabel[] = daysOfWeek;

    schools: Array<SchoolWithPricesDto> = this.dialogConfig.data.schools;
    rooms: Array<RoomDto> | undefined;
    teachers: Array<IdNameDto> | undefined;
    minDate: Date = new Date();

    // Formulaires
    form: FormGroup = this.danceClassFormService.new(this.object());

    constructor() {
        super();
        if (this.object()) {
            this.onSchoolChange(this.object()!.school!.id!);
        } else if (this.schools.length === 1) {
            this.onSchoolChange(this.schools[0].id!);
        }
        this.handleValidity();
    }

    private handleValidity() {
        this.valid.set(this.form.valid);

        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    save(): Observable<boolean> {
        const danceClassDto: DanceClassWithTeachersDto = this.danceClassFormService.toBean(this.form);
        if (this.object() === undefined) {
            return this.danceClassControllerService.createDanceClass(Observable).pipe(
                map(() => true)
            );
        }
        return this.danceClassControllerService.updateDanceClass(danceClassDto).pipe(
            map(() => true)
        );
    }

    /**
     * Lorsqu'on sélectionne une école, il faut récupérer les salles et les profs.
     * @param eventId
     */
    onSchoolChange(eventId: number) {
        this.roomControllerService.findRoomsBySchoolId(eventId).subscribe((rooms: Array<RoomDto>)=> {
            this.rooms = rooms;
        });
        this.personControllerService.findPeopleByCriteria(undefined, undefined, undefined, eventId, 'DIRECTOR').subscribe((teachers: Array<PersonDto>) => {
            this.teachers = teachers.map(teacher => ({
                id: teacher.id,
                name: teacher.firstName + ' ' + teacher.lastName
            }));
        });
    }

    get teachersForm(): FormArray {
        return this.form.get('teachers') as FormArray;
    }

    addTeacher() {
        this.teachersForm.push(this.danceClassFormService.newTeacherForm());
    }

    deleteTeacher(index: number) {
        this.teachersForm.removeAt(index);
    }

    isTeacherInvalid(controlName: string, index: number): boolean {
        const control = this.form.get(`teachers.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    protected readonly personStatuses = personStatuses;
}
