import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {ContactDto} from "sm-swagger-client";

@Injectable({
  providedIn: 'root'
})
export class InfoContactFormService {
    private formBuilder = inject(FormBuilder);

    new(): FormGroup {
        return this.formBuilder.group({
            name: [null, Validators.required],
            email: [null, [Validators.required, Validators.email]],
            subject: [null, Validators.required],
            content: [null, Validators.required]
        });
    }

    toBean(form: FormGroup): ContactDto {
        return {
            name: form.get('name')!.value,
            email: form.get('email')!.value,
            subject: form.get('subject')!.value,
            content: form.get('content')!.value
        };
    }
}
