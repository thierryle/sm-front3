import {AbstractControl, FormControlStatus, FormGroup, ValidationErrors} from "@angular/forms";
import {Observable, Subject} from "rxjs";
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {Component, inject, WritableSignal} from "@angular/core";
import {EditTab} from "@/services/referentiel-service";

@Component({
    standalone: true,
    template: ''
})
export abstract class BaseEdit<T> {
    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    // Objet à éditer
    object: WritableSignal<T | undefined> = this.dialogConfig.data.object;
    creating: boolean = this.object() == undefined;

    // Validité du bouton de validation (dans le footer)
    valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    // Onglet courant
    editTab: typeof EditTab = EditTab;
    tab: WritableSignal<EditTab | undefined> = this.dialogConfig.data.tab;

    // Rôle
    role: WritableSignal<string | undefined> = this.dialogConfig.data.role;

    submitted: boolean = false;

    protected constructor() {
        // Le submit est envoyé depuis le footer
        const submit: Subject<boolean> = this.dialogConfig.data.submit;
        submit.subscribe((save: boolean) => {
            if (save) {
                this.submitted = true;
                this.save().subscribe((close) => {
                    if (!close) {
                        this.submitted = false;
                    } else {
                        this.dialogRef.close(true);
                    }
                });
            } else {
                this.dialogRef.close(false);
            }
        });
    }

    protected checkStatus(tab: EditTab, status: FormControlStatus): void {
        if (this.tab() === tab) {
            this.valid.set(status === 'VALID');
        }
    }

    // abstract initForm(): FormGroup;

    /**
     * Le retour indique s'il faut fermer la modal.
     */
    abstract save(): Observable<boolean>;

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    // isError(controlName: string, error: string): boolean {
    //     const control = this.form?.get(controlName);
    //     if (!control) {
    //         return false;
    //     }
    //     return control.errors?.[error];
    // }

    getError(form: FormGroup, controlName: string): ValidationErrors | null {
        const control = form.get(controlName);
        if (!control) {
            return null;
        }
        return control.errors;
    }

    // update(form: FormGroup, controlName: string, value: any) {
    //     const control = form.get(controlName);
    //     if (control) {
    //         control.patchValue(value, {onlySelf:true, emitEvent:false});
    //     }
    // }

    asFormGroup(control: AbstractControl): FormGroup {
        return control as FormGroup;
    }
}
