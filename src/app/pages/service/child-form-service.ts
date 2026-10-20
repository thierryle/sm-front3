import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {PersonDto} from "sm-swagger-client";

@Injectable({
  providedIn: 'root'
})
export class ChildFormService {
    formBuilder = inject(FormBuilder);

    new(): FormGroup {
        return this.formBuilder.group({
            firstName: [null, Validators.required],
            lastName: [null, Validators.required],
            gender: [null, Validators.required],
            birthdate: [null, Validators.required]
        });
    }

    toBean(form: FormGroup): PersonDto {
        return {
            firstName: form.get('firstName')?.value,
            lastName: form.get('lastName')?.value,
            gender: form.get('gender')?.value,
            birthdate: form.get('birthdate')?.value
        }
    }
}
