import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {PersonControllerService, PersonDetailDto} from "sm-swagger-client";
import {existingEmailValidator} from "@/validators/existing-email.validator";

@Injectable({
  providedIn: 'root'
})
export class ContactFormService {
    formBuilder = inject(FormBuilder);
    personControllerService = inject(PersonControllerService);

    new(person?: PersonDetailDto): FormGroup {
        return this.formBuilder.group({
            id: person?.id,
            firstName: [person?.firstName, Validators.required],
            lastName: [person?.lastName, Validators.required],
            gender: [person?.gender, Validators.required],
            email: [person?.email, {validators: Validators.email, asyncValidators: existingEmailValidator(this.personControllerService, person?.id), updateOn: 'blur'}],
            phoneNumber: [person?.phoneNumber],
            address: [person?.address],
            birthdate: [person?.birthdate ? new Date(person.birthdate) : null, Validators.required],
            info: [person?.info]
        });
    }

    toBean(form: FormGroup): PersonDetailDto {
        return {
            id: form.get('id')?.value,
            firstName: form.get('firstName')?.value,
            lastName: form.get('lastName')?.value,
            gender: form.get('gender')?.value,
            email: form.get('email')?.value,
            phoneNumber: form.get('phoneNumber')?.value,
            address: form.get('address')?.value,
            birthdate: form.get('birthdate')?.value,
            info: form.get('info')?.value
        }
    }
}
