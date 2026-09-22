import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {
    BirthdateVerificationDto,
    LoginDto,
    PersonControllerService,
    RegisterDto,
    RequestPasswordDto,
    RoomDto,
    TokenDto
} from "sm-swagger-client";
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

    newOtp(email: string, withPassword: boolean, withBirthdate: boolean): FormGroup {
        return this.formBuilder.group({
            email: [email],
            otp: [null, withBirthdate ? null : Validators.required],
            birthdate: [null, withBirthdate ? Validators.required : null],
            password: [null, withPassword ? Validators.required : null],
            confirmPassword: [null, withPassword ? Validators.required : null]
        }, {validators: passwordMatchValidator});
    }

    // /**
    //  * Rend obligatoire ou non le mot de passe dans le formulaire.
    //  * @param form
    //  * @param required
    //  */
    // passwordRequired(form: FormGroup, required: boolean) {
    //     const passwordControl = form.get('password');
    //     const confirmPasswordControl = form.get('confirmPassword');
    //
    //     if (required) {
    //         passwordControl?.setValidators([Validators.required]);
    //         confirmPasswordControl?.setValidators([Validators.required]);
    //     } else {
    //         passwordControl?.clearValidators();
    //         confirmPasswordControl?.clearValidators();
    //     }
    //
    //     passwordControl?.updateValueAndValidity();
    //     confirmPasswordControl?.updateValueAndValidity();
    // }

    newForgottenPassword(): FormGroup {
        return this.formBuilder.group({
            email: [null, [Validators.required, Validators.email]]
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

    toOtpBean(form: FormGroup, schoolId?: number): TokenDto {
        return {
            email: form.get('email')!.value,
            token: form.get('otp')!.value,
            newPassword: form.get('password')!.value,
            schoolId: schoolId
        }
    }

    toForgottenPasswordBean(form: FormGroup): RequestPasswordDto {
        return {
            email: form.get('email')!.value
        }
    }

    toBirthdateVerificationBean(form: FormGroup): BirthdateVerificationDto {
        return {
            email: form.get('email')!.value,
            birthdate: form.get('birthdate')!.value,
            newPassword: form.get('password')!.value
        }
    }
}
