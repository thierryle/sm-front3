import {inject, Injectable} from '@angular/core';
import {AbstractControl, AsyncValidatorFn, FormBuilder, FormGroup, Validators} from "@angular/forms";
import {passwordMatchValidator} from "@/validators/password-match.validator";
import {
    EventControllerService, EventWithTeachersDto,
    ImageDetailDto,
    PersonControllerService,
    PersonDetailDto,
    ResetPasswordDto,
    SchoolRelationDto
} from "sm-swagger-client";
import {map} from "rxjs/operators";
import {of} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class EventFormService {
    formBuilder = inject(FormBuilder);

    new(event?: EventWithTeachersDto): FormGroup {
        // const formArray: FormGroup[] = person?.schoolRelations ? person.schoolRelations.map(schoolRelation => this.newSchoolRelationForm(schoolRelation)) : [];
        const startDate: Date | undefined = event?.startDate ? new Date(event!.startDate) : undefined;
        const endDate: Date | undefined = event?.endDate ? new Date(event!.endDate) : undefined;

        return this.formBuilder.group({
            id: event?.id,
            schoolId: event?.school?.id,
            name: [event?.name, Validators.required],
            restriction: [event?.restriction, Validators.required],
            roomId: event?.room?.id,
            address: event?.address,
            description: [event?.description, Validators.required],
            startDate: [startDate, Validators.required],
            startTime: [startDate, Validators.required],
            endDate: [endDate, Validators.required],
            endTime: [endDate, Validators.required]
            // email: [person?.email, {validators: Validators.email, asyncValidators: this.emailValidator(person?.id), updateOn: 'blur'}],
            // phoneNumber: [person?.phoneNumber],
            // address: [person?.address],
            // birthdate: [person?.birthdate ? new Date(person.birthdate) : null, Validators.required],
            // role: [person?.role],
            // status: [person?.status],
            // schoolRelations: this.formBuilder.array(formArray)
        });
    }

    updateSchoolId(form: FormGroup, schoolId: number) {
        form.get('schoolId')?.patchValue(schoolId, {onlySelf:true, emitEvent:false});
    }

    // newSchoolRelationForm(schoolRelation?: SchoolRelationDto): FormGroup {
    //     return this.formBuilder.group({
    //         schoolId: [schoolRelation?.school?.id, Validators.required],
    //         role: [schoolRelation?.role, Validators.required]
    //     });
    // }

    newImageForm(image?: ImageDetailDto): FormGroup {
        return this.formBuilder.group({
            name: [image?.name, Validators.required],
            contentType: [image?.name, Validators.required],
            data: [image?.data, Validators.required],
        });
    }

    toBean(form: FormGroup): EventWithTeachersDto {
        return {
            id: form.get('id')?.value,
            school: form.get('schoolId')?.value ? {id: form.get('schoolId')?.value} : undefined,
            name: form.get('name')?.value,
            restriction: form.get('restriction')?.value,
            room: form.get('roomId')?.value ? {id: form.get('roomId')?.value} : undefined,
            address: form.get('address')?.value,
            description: form.get('description')?.value,
            startDate: this.getDateAndTime(form.get('startDate')?.value, form.get('startTime')?.value),
            endDate: this.getDateAndTime(form.get('endDate')?.value, form.get('endTime')?.value)
            // email: form.get('email')?.value,
            // phoneNumber: form.get('phoneNumber')?.value,
            // address: form.get('address')?.value,
            // birthdate: form.get('birthdate')?.value,
            // role: form.get('role')?.value,
            // status: form.get('status')?.value,
            // schoolRelations: form.get('schoolRelations')?.value.map((schoolRelation: any) => ({
            //     school: {id: schoolRelation.schoolId},
            //     role: schoolRelation.role
            // }))
        }
    }

    toImageBean(form: FormGroup): ImageDetailDto {
        return {
            name: form.get('name')?.value,
            contentType: form.get('contentType')?.value,
            data: form.get('data')?.value
        }
    }

    private getDateAndTime(date: Date, time: Date): string {
        const result = new Date();
        result.setUTCFullYear(date.getFullYear());
        result.setUTCMonth(date.getMonth(), date.getDate());
        result.setUTCHours(time.getHours(), time.getMinutes(), 0);
        return result.toISOString();
    }
}
