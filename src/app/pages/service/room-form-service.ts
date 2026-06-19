import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {RoomDto} from "sm-swagger-client";

@Injectable({
  providedIn: 'root'
})
export class RoomFormService {
    formBuilder = inject(FormBuilder);

    new(room?: RoomDto): FormGroup {
        return this.formBuilder.group({
            id: room?.id,
            schoolId: room?.school?.id,
            name: [room?.name, Validators.required],
            address: room?.address
        });
    }

    toBean(form: FormGroup): RoomDto {
        return {
            id: form.get('id')?.value,
            school: form.get('schoolId')?.value ? {id: form.get('schoolId')?.value} : undefined,
            name: form.get('name')?.value,
            address: form.get('address')?.value
        }
    }
}
