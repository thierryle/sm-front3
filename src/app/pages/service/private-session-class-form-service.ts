import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {PrivateSessionClassDto} from "sm-swagger-client";

@Injectable({
  providedIn: 'root'
})
export class PrivateSessionClassFormService {
    formBuilder = inject(FormBuilder);

    new(privateSessionId: number, privateSessionClass?: PrivateSessionClassDto): FormGroup {
        return this.formBuilder.group({
            id: privateSessionClass?.id,
            privateSessionId: privateSessionId,
            name: [privateSessionClass?.name, Validators.required],
            roomId: privateSessionClass?.room?.id,
            duration: [privateSessionClass?.duration, Validators.required],
            price: [privateSessionClass?.price, Validators.required],
            infoEmail: privateSessionClass?.infoEmail
        });
    }

    toBean(form: FormGroup): PrivateSessionClassDto {
        return {
            id: form.get('id')?.value,
            privateSession: {id: form.get('privateSessionId')!.value},
            name: form.get('name')?.value,
            room: form.get('roomId')?.value ? {id: form.get('roomId')!.value} : undefined,
            duration: form.get('duration')?.value,
            price: form.get('price')?.value,
            infoEmail: form.get('infoEmail')?.value
        }
    }
}
