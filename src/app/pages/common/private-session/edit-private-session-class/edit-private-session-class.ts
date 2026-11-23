import {Component, inject, Signal} from '@angular/core';
import {BaseEdit} from "@/pages/common/base-edit";
import {
    PrivateSessionClassControllerService,
    PrivateSessionClassDto,
    PrivateSessionDto,
    RoomDto
} from "sm-swagger-client";
import {Observable} from "rxjs";
import {FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {PrivateSessionClassFormService} from "@/pages/service/private-session-class-form-service";
import {map} from "rxjs/operators";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputNumber} from "primeng/inputnumber";
import {InputText} from "primeng/inputtext";
import {Select} from "primeng/select";

@Component({
    selector: 'app-edit-private-session-class',
    imports: [
        FormsModule,
        InputFrame,
        InputNumber,
        InputText,
        ReactiveFormsModule,
        Select
    ],
    templateUrl: './edit-private-session-class.html',
    styleUrl: './edit-private-session-class.scss'
})
export class EditPrivateSessionClass extends BaseEdit<PrivateSessionClassDto> {
    rooms: Signal<Array<RoomDto>> = this.dialogConfig.data.rooms;
    privateSession: Signal<PrivateSessionDto> = this.dialogConfig.data.privateSession;

    private privateSessionClassControllerService = inject(PrivateSessionClassControllerService);
    private privateSessionClassFormService = inject(PrivateSessionClassFormService);

    // Formulaire
    form: FormGroup = this.privateSessionClassFormService.new(this.privateSession().id!, this.object());

    constructor() {
        super();
        this.handleValidity();
    }

    private handleValidity() {
        this.valid.set(this.form.valid);
        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    save(): Observable<boolean> {
        const privateSession: PrivateSessionDto = this.privateSessionClassFormService.toBean(this.form);
        if (this.object() === undefined) {
            return this.privateSessionClassControllerService.createPrivateSessionClass(privateSession).pipe(
                map(() => true)
            );
        }
        return this.privateSessionClassControllerService.updatePrivateSessionClass(privateSession).pipe(
            map(() => true)
        );
    }
}
