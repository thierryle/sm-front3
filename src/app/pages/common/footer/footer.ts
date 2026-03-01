import {Component, inject, WritableSignal} from '@angular/core';
import {Subject} from "rxjs";
import {DynamicDialogConfig} from "primeng/dynamicdialog";
import {Button} from "primeng/button";
import {EditTab} from "@/services/referentiel-service";

@Component({
    selector: 'app-footer',
    imports: [
        Button
    ],
    templateUrl: './footer.html',
    standalone: true,
    styleUrl: './footer.scss'
})
export class Footer {
    dialogConfig = inject(DynamicDialogConfig);
    valid: WritableSignal<EditTab> = this.dialogConfig.data.valid;
    submit: Subject<boolean> = this.dialogConfig.data.submit;

    close() {
        this.submit.next(false);
    }

    save() {
        this.submit.next(true);
    }
}
