import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {passwordMatchValidator} from "@/validators/password-match.validator";
import {
    DanceClassDto,
    ImageDetailDto,
    PersonControllerService,
    PersonDetailDto,
    ResetPasswordDto,
    SchoolRelationDto,
    PersonDetailAndDanceClassesDto
} from "sm-swagger-client";
import {existingEmailValidator} from "@/validators/existing-email.validator";

@Injectable({
  providedIn: 'root'
})
export class PersonFormService {
    formBuilder = inject(FormBuilder);
    personControllerService = inject(PersonControllerService);

    new(person?: PersonDetailDto): FormGroup {
        const formArray: FormGroup[] = person?.schoolRelations ? person.schoolRelations.map(schoolRelation => this.newSchoolRelationForm(schoolRelation)) : [];

        return this.formBuilder.group({
            id: person?.id,
            firstName: [person?.firstName, Validators.required],
            lastName: [person?.lastName, Validators.required],
            gender: [person?.gender, Validators.required],
            // email: [person?.email, Validators.email, existingEmailValidator(person?.id)],
            // email: [person?.email, {validators: Validators.email, asyncValidators: this.emailValidator(person?.id), updateOn: 'blur'}],
            email: [person?.email, {validators: Validators.email, asyncValidators: existingEmailValidator(this.personControllerService, person?.id), updateOn: 'blur'}],
            phoneNumber: [person?.phoneNumber],
            address: [person?.address],
            birthdate: [person?.birthdate ? new Date(person.birthdate) : undefined, Validators.required],
            role: [person?.role],
            status: [person?.status],
            schoolRelations: this.formBuilder.array(formArray),
            danceClasses: this.formBuilder.array([])
        });
    }

    // updateEmailValidators(form: FormGroup, personId: number | undefined) {
    //     form.get('email')?.setAsyncValidators(this.emailValidator(personId));
    // }

    updatePersonId(form: FormGroup, personId: number | undefined) {
        form.get('id')?.patchValue(personId, {onlySelf:true, emitEvent:false});
        form.get('email')?.setAsyncValidators(existingEmailValidator(this.personControllerService, personId));
    }

    // emailValidator(personId: number | undefined): AsyncValidatorFn {
    //     return (control: AbstractControl) => {
    //         if (!control.value || !(control.value as string).includes('@') || control.pristine) {
    //             return of(null);
    //         }
    //         return this.personControllerService.findPersonIdByEmail(control.value).pipe(
    //             map((foundPersonId: number) => {
    //                 if (foundPersonId) {
    //                     // Adresse e-mail trouvée : appartient-elle à la personne en cours de modification ?
    //                     if (personId && foundPersonId === personId) {
    //                         return null;
    //                     }
    //                     return {"emailExists": true};
    //                 }
    //                 return null;
    //             })
    //         );
    //     }
    // }

    newSchoolRelationForm(schoolRelation?: SchoolRelationDto): FormGroup {
        return this.formBuilder.group({
            schoolId: [schoolRelation?.school?.id, Validators.required],
            role: [schoolRelation?.role, Validators.required],
            lastSubscriptionDate: schoolRelation?.lastSubscriptionDate ? new Date(schoolRelation.lastSubscriptionDate) : undefined
        });
    }

    newPasswordForm(): FormGroup {
        return this.formBuilder.group({
            password: [null, Validators.required],
            confirmPassword: [null, Validators.required]
        }, {validators: passwordMatchValidator});
    }

    newImageForm(image?: ImageDetailDto): FormGroup {
        return this.formBuilder.group({
            name: [image?.name, Validators.required],
            contentType: [image?.name, Validators.required],
            data: [image?.data, Validators.required],
        });
    }

    newDanceClassForm(danceClass?: DanceClassDto): FormGroup {
        return this.formBuilder.group({
            danceClassId: [danceClass?.id, Validators.required]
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
            role: form.get('role')?.value,
            status: form.get('status')?.value,
            schoolRelations: form.get('schoolRelations')?.value.map((schoolRelation: any) => ({
                school: {id: schoolRelation.schoolId},
                role: schoolRelation.role,
                lastSubscriptionDate: schoolRelation.lastSubscriptionDate ? this.getDate(schoolRelation.lastSubscriptionDate) : undefined
            }))
        }
    }

    toBeanWithDanceClasses(form: FormGroup): PersonDetailAndDanceClassesDto {
        return {
            person: this.toBean(form),
            danceClasses: form.get('danceClasses')?.value.map((danceClass: any) => ({
                id: danceClass.danceClassId
            }))
        };
    }

    toPasswordBean(form: FormGroup): ResetPasswordDto {
        return {
            newPassword: form.get('password')?.value
        }
    }

    toImageBean(form: FormGroup): ImageDetailDto {
        return {
            name: form.get('name')?.value,
            contentType: form.get('contentType')?.value,
            data: form.get('data')?.value
        }
    }

    private getDate(date: Date): string {
        const result = new Date();
        result.setUTCFullYear(date.getFullYear());
        result.setUTCMonth(date.getMonth(), date.getDate());
        return result.toISOString();
    }
}
