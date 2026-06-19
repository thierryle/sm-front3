import {Component, inject} from '@angular/core';
import {RoomControllerService, RoomDto, SchoolWithPricesDto} from "sm-swagger-client";
import {FormGroup, ReactiveFormsModule} from "@angular/forms";
import {Observable} from "rxjs";
import {map} from "rxjs/operators";
import {BaseEdit} from "@/pages/common/base-edit";
import {RoomFormService} from "@/pages/service/room-form-service";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText} from "primeng/inputtext";
import {Select} from "primeng/select";

@Component({
    selector: 'app-edit-room',
    imports: [
        InputFrame,
        InputText,
        ReactiveFormsModule,
        Select
    ],
    templateUrl: './edit-room.html',
    styleUrl: './edit-room.scss',
    standalone: true
})
export class EditRoom extends BaseEdit<RoomDto> {
    roomControllerService = inject(RoomControllerService);
    roomFormService = inject(RoomFormService);

    schools: Array<SchoolWithPricesDto> = this.dialogConfig.data.schools;

    // Formulaires
    form: FormGroup = this.roomFormService.new(this.object());

    constructor() {
        super();
        this.handleValidity();
    }

    private handleValidity() {
        this.valid.set(this.form.valid);

        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    save(): Observable<boolean> {
        const roomDto: RoomDto = this.roomFormService.toBean(this.form);
        if (this.object() === undefined) {
            return this.roomControllerService.createRoom(roomDto).pipe(
                map(() => true)
            );
        }
        return this.roomControllerService.updateRoom(roomDto).pipe(
            map(() => true)
        );
    }
}
