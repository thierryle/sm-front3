import {Component, inject, WritableSignal} from '@angular/core';
import {ClassInstanceControllerService, ClassInstanceDto, NameDto, PersonControllerService} from "sm-swagger-client";
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Subject} from "rxjs";
import {AutoComplete} from "primeng/autocomplete";
import {Checkbox} from "primeng/checkbox";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";

@Component({
    selector: 'app-delete-student',
    imports: [
        Checkbox,
        FormsModule,
        ReactiveFormsModule
    ],
    templateUrl: './delete-student.html',
    styleUrl: './delete-student.scss',
    standalone: true
})
export class DeleteStudent {
    classInstanceControllerService = inject(ClassInstanceControllerService);
    personControllerService = inject(PersonControllerService);

    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    classInstance: WritableSignal<ClassInstanceDto> = this.dialogConfig.data.classInstance;
    student: WritableSignal<NameDto> = this.dialogConfig.data.student;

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
                this.submitted = true;
                this.classInstanceControllerService.deleteStudent1(this.classInstance().id!, this.student().id!, this.form.get('refund')!.value).subscribe((removed: boolean) => {
                    this.dialogRef.close(removed);
                });
            } else {
                this.dialogRef.close(false);
            }
        });

        this.form = this.formBuilder.group({
            refund: false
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
}
