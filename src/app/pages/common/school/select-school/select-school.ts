import {Component, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {SchoolWithPricesDto} from "sm-swagger-client";
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {Subject} from "rxjs";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";

@Component({
    selector: 'app-select-school',
    imports: [
        InputFrame,
        ReactiveFormsModule,
        Select
    ],
    templateUrl: './select-school.html',
    styleUrl: './select-school.scss',
    standalone: true
})
export class SelectSchool {
    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    schools: WritableSignal<Array<SchoolWithPricesDto>> = this.dialogConfig.data.schools;

    // Validité du bouton de validation (dans le footer)
    valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    form: FormGroup;
    formBuilder = inject(FormBuilder);
    submitted: boolean = false;

    constructor() {
        // Le submit est envoyé depuis le footer
        const submit: Subject<boolean> = this.dialogConfig.data.submit;
        submit.subscribe((save: boolean) => {
            if (save) {
                this.dialogRef.close(this.form.get('schoolId')!.value);
            } else {
                this.dialogRef.close();
            }
        });

        this.form = this.formBuilder.group({
            schoolId: [null, Validators.required]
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

    // private toBean(): BookListDto {
    //     return {
    //         danceClassId: this.danceClass().id!,
    //         danceClassDates: this.form.get('date')!.value
    //     };
    // }
}
