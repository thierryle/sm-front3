import {FormControlStatus, FormGroup, ValidationErrors} from "@angular/forms";
import {Observable, Subject} from "rxjs";
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {Component, inject, WritableSignal} from "@angular/core";
import {EditTab} from "@/services/referentiel-service";

@Component({
    standalone: true,
    template: ''
})
export abstract class BaseForm {
    submitted: boolean = false;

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
