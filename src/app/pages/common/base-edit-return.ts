import {FormGroup, ValidationErrors} from "@angular/forms";
import {Observable, Subject} from "rxjs";
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {Component, inject, WritableSignal} from "@angular/core";

@Component({
    standalone: true,
    template: ''
})
export abstract class BaseEditReturn<T> {
    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    // Validité du bouton de validation (dans le footer)
    valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    submitted: boolean = false;

    protected constructor() {
        // Le submit est envoyé depuis le footer
        const submit: Subject<boolean> = this.dialogConfig.data.submit;
        submit.subscribe((save: boolean) => {
            if (save) {
                this.submitted = true;
                this.save().subscribe((result: T) => {
                    console.log('Save result:', result);
                    this.submitted = false;
                    this.dialogRef.close(result);
                });
            } else {
                this.dialogRef.close();
            }
        });
    }

    // protected checkStatus(status: FormControlStatus): void {
    //     this.valid.set(status === 'VALID');
    // }

    abstract save(): Observable<T>;

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    getError(form: FormGroup, controlName: string): ValidationErrors | null {
        const control = form.get(controlName);
        if (!control) {
            return null;
        }
        return control.errors;
    }
}
