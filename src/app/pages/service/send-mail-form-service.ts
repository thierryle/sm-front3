import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {SendMailDto} from "sm-swagger-client";

@Injectable({
  providedIn: 'root'
})
export class SendMailFormService {
    formBuilder = inject(FormBuilder);

    new(withRecipients: boolean): FormGroup {
        return this.formBuilder.group({
            recipients: [null, withRecipients ? Validators.required : null],
            subject: [null, Validators.required],
            content: [null, Validators.required]
        });
    }

    toBean(form: FormGroup): SendMailDto {
        return {
            recipients: form.get('recipients')?.value,
            subject: form.get('subject')?.value,
            content: form.get('content')?.value
        };
    }
}
