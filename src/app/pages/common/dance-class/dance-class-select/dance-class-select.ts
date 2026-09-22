import {Component, inject, WritableSignal} from '@angular/core';
import {BaseEditReturn} from "@/pages/common/base-edit-return";
import {DanceClassWithTeachersDto} from "sm-swagger-client";
import {Observable, of} from "rxjs";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";

@Component({
  selector: 'app-dance-class-select',
    imports: [
        FormsModule,
        InputFrame,
        ReactiveFormsModule,
        Select,
        DanceClass2Pipe
    ],
  templateUrl: './dance-class-select.html',
  styleUrl: './dance-class-select.scss',
})
export class DanceClassSelect extends BaseEditReturn<DanceClassWithTeachersDto>{
    danceClasses: WritableSignal<Array<DanceClassWithTeachersDto>> = this.dialogConfig.data.danceClasses;

    form: FormGroup;
    formBuilder = inject(FormBuilder);

    constructor() {
        super();

        this.form = this.formBuilder.group({
            danceClass: [null, Validators.required]
        });
        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    save(): Observable<DanceClassWithTeachersDto> {
        const danceClass: DanceClassWithTeachersDto = this.form.get('danceClass')?.value;
        return of(danceClass);
    }
}
