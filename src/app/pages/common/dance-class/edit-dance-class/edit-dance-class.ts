import {Component, effect, inject, Signal} from '@angular/core';
import {FormArray, FormGroup, ReactiveFormsModule} from "@angular/forms";
import {Observable} from "rxjs";
import {DanceClassFormService} from "@/pages/service/dance-class-form-service";
import {
    DanceClassControllerService,
    DanceClassWithTeachersDto,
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
import {CodeLabel, daysOfWeek} from "@/services/referentiel-service";
import {Checkbox} from "primeng/checkbox";
import {PersonPipe} from "@/pipes/person-pipe";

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
        Checkbox,
        PersonPipe
    ],
    templateUrl: './edit-dance-class.html',
    styleUrl: './edit-dance-class.scss',
    standalone: true
})
export class EditDanceClass extends BaseEdit<DanceClassWithTeachersDto> {
    private roomControllerService = inject(RoomControllerService);
    private personControllerService = inject(PersonControllerService);
    private danceClassControllerService = inject(DanceClassControllerService);
    private danceClassFormService = inject(DanceClassFormService);

    readonly daysOfWeek: CodeLabel[] = daysOfWeek;

    schools: Signal<Array<SchoolWithPricesDto>> = this.dialogConfig.data.schools; // Toutes les écoles de l'utilisateur
    school: Signal<SchoolWithPricesDto | undefined> = this.dialogConfig.data.school; // Ecole sélectionnée

    rooms?: Array<RoomDto>;
    teachers?: Array<PersonDto>;
    minDate: Date = new Date();

    // Formulaire
    form: FormGroup = this.danceClassFormService.new(this.school()?.id, this.object());

    constructor() {
        super();
        this.minDate.setHours(0, 0, 0);
        if (this.school()) {
            this.onSchoolChange(this.school()!.id!);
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
            return this.danceClassControllerService.createDanceClass(danceClassDto).pipe(
                map(() => true)
            );
        }
        return this.danceClassControllerService.updateDanceClass(danceClassDto).pipe(
            map(() => true)
        );
    }

    /**
     * Lorsqu'on sélectionne une école, il faut récupérer les salles et les profs.
     * @param schoolId
     */
    onSchoolChange(schoolId: number) {
        this.roomControllerService.findRoomsBySchoolId(schoolId).subscribe((rooms: Array<RoomDto>)=> {
            this.rooms = rooms;
        });
        this.personControllerService.findPeopleByCriteria(undefined, undefined, undefined, schoolId, 'TEACHER').subscribe((teachers: Array<PersonDto>) => {
            this.teachers = teachers;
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
}
