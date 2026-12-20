import {Component, inject, Signal} from '@angular/core';
import {BaseEdit} from "@/pages/common/base-edit";
import {PersonFormService} from "@/pages/service/person-form-service";
import {CodeLabel, genders} from "@/services/referentiel-service";
import {FormArray, FormGroup, ReactiveFormsModule} from "@angular/forms";
import {Observable} from "rxjs";
import {map} from "rxjs/operators";
import {
    DanceClassDto,
    PersonControllerService,
    PersonDetailAndDanceClassesDto,
    PersonDetailDto,
    SchoolDetailDto
} from "sm-swagger-client";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {InputText} from "primeng/inputtext";
import {Button} from "primeng/button";
import {DatePicker} from "primeng/datepicker";

@Component({
    selector: 'app-edit-student',
    imports: [
        ReactiveFormsModule,
        InputFrame,
        Select,
        DanceClass2Pipe,
        InputText,
        Button,
        DatePicker
    ],
    templateUrl: './edit-student.html',
    styleUrl: './edit-student.scss',
    standalone: true
})
export class EditStudent extends BaseEdit<PersonDetailDto> {
    private personControllerService = inject(PersonControllerService);
    private personFormService = inject(PersonFormService);

    readonly genders: CodeLabel[] = genders;

    schools: Signal<Array<SchoolDetailDto>> = this.dialogConfig.data.schools;
    allDanceClasses: Signal<Array<DanceClassDto>> = this.dialogConfig.data.allDanceClasses;
    personDanceClasses: Signal<Array<DanceClassDto>> = this.dialogConfig.data.personDanceClasses;

    // Formulaire
    form: FormGroup = this.personFormService.new(this.object());

    constructor() {
        super();
        this.handleValidity();

        this.personDanceClasses().forEach(personDanceClass => this.addDanceClass(personDanceClass));
    }

    private handleValidity() {
        this.valid.set(this.form.valid);
        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    override save(): Observable<boolean> {
        if (this.object() === undefined) {
            return this.createPerson().pipe(
                map(() => false)
            );
        }
        return this.updatePerson().pipe(
            map(() => true)
        );
    }

    private createPerson(): Observable<PersonDetailDto> {
        const personDetailAndDanceClassesDto: PersonDetailAndDanceClassesDto = this.personFormService.toBeanWithDanceClasses(this.form);
        return this.personControllerService.createPersonWithDanceClasses(personDetailAndDanceClassesDto);
    }

    private updatePerson(): Observable<PersonDetailDto> {
        const personDetailAndDanceClassesDto: PersonDetailAndDanceClassesDto = this.personFormService.toBeanWithDanceClasses(this.form);
        return this.personControllerService.updatePersonWithDanceClasses(personDetailAndDanceClassesDto);
    }

    get danceClasses(): FormArray {
        return this.form.get('danceClasses') as FormArray;
    }

    addDanceClass(danceClass?: DanceClassDto) {
        this.danceClasses.push(this.personFormService.newDanceClassForm(danceClass));
    }

    deleteDanceClass(index: number) {
        this.danceClasses.removeAt(index);
    }
}
