import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {
    PersonBasicInfosDto,
    PersonControllerService,
    PersonDetailDto,
    RegisterDto,
    SubscriptionDto
} from "sm-swagger-client";
import {existingActiveEmailValidator} from "@/validators/existing-active-email.validator";
import {passwordMatchValidator} from "@/validators/password-match.validator";

@Injectable({
  providedIn: 'root'
})
export class RegistrationFormService {
    private personControllerService = inject(PersonControllerService);
    private formBuilder = inject(FormBuilder);

    new(): FormGroup {
        return this.formBuilder.group({
            firstName: [null, Validators.required],
            lastName: [null, Validators.required],
            email: [null, {validators: [Validators.required, Validators.email], asyncValidators: existingActiveEmailValidator(this.personControllerService), updateOn: 'blur'}],
            password: [null, Validators.required],
            confirmPassword: [null, Validators.required],
            gender: [null, Validators.required],
            birthdate: [null, Validators.required],
            phoneNumber: [null, Validators.required],
            address: [null, Validators.required],
            selectedPrice: [null, Validators.required],
            attachment: null,
            attachmentName: null
        }, {validators: passwordMatchValidator});
    }

    newRenew(person?: PersonDetailDto): FormGroup {
        return this.formBuilder.group({
            address: [person?.address, Validators.required],
            selectedPrice: [null, Validators.required],
            attachment: null,
            attachmentName: null
        });
    }

    toBean(form: FormGroup): RegisterDto {
        return {
            firstName: form.get('firstName')!.value,
            lastName: form!.get('lastName')!.value,
            email: form.get('email')!.value,
            password: form.get('password')!.value,
            gender: form.get('gender')!.value,
            birthdate: form.get('birthdate')!.value,
            phoneNumber: form.get('phoneNumber')!.value,
            address: form.get('address')!.value
        };
    }

    toRenewBean(id: number, form: FormGroup): PersonBasicInfosDto {
        return {
            id: id,
            address: form.get('address')!.value
        };
    }
}
