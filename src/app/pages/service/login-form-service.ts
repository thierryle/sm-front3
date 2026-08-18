import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {LoginDto, PersonControllerService, RegisterDto, RoomDto, TokenDto} from "sm-swagger-client";
import {existingActiveEmailValidator} from "@/validators/existing-active-email.validator";
import {passwordMatchValidator} from "@/validators/password-match.validator";

@Injectable({
  providedIn: 'root'
})
export class LoginFormService {
    private personControllerService = inject(PersonControllerService);
    formBuilder = inject(FormBuilder);

    new(): FormGroup {
        return this.formBuilder.group({
            email: [null, [Validators.required, Validators.email]],
            password: [null, [Validators.required]]
        });
    }

    newRegister(): FormGroup {
        return this.formBuilder.group({
            firstName: [null, Validators.required],
            lastName: [null, Validators.required],
            email: [null, {validators: [Validators.required, Validators.email], asyncValidators: existingActiveEmailValidator(this.personControllerService), updateOn: 'blur'}],
            password: [null, Validators.required],
            confirmPassword: [null, Validators.required],
            gender: [null, Validators.required],
            birthdate: [null, Validators.required],
            phoneNumber: [null, Validators.required]
        }, {validators: passwordMatchValidator});
    }

    newOtp(email?: string): FormGroup {
        return this.formBuilder.group({
            email: [email],
            otp: [null, Validators.required]
        });
    }

    toBean(form: FormGroup): LoginDto {
        return {
            email: form.get('email')!.value,
            password: form.get('password')!.value
        }
    }

    toRegisterBean(form: FormGroup, schoolId?: number): RegisterDto {
        return {
            firstName: form.get('firstName')!.value,
            lastName: form.get('lastName')!.value,
            email: form.get('email')!.value,
            password: form.get('password')!.value,
            gender: form.get('gender')!.value,
            birthdate: form.get('birthdate')!.value,
            phoneNumber: form.get('phoneNumber')!.value,
            schoolId: schoolId
        };
    }

    toOtpBeanform(form: FormGroup, schoolId?: number): TokenDto {
        return {
            email: form.get('email')!.value,
            token: form.get('otp')!.value,
            schoolId: schoolId
        }
    }
}
