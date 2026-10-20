import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {DanceClassWithTeachersDto, PersonDto} from "sm-swagger-client";

@Injectable({
  providedIn: 'root'
})
export class DanceClassFormService {
    formBuilder = inject(FormBuilder);

    new(schoolId?: number, danceClass?: DanceClassWithTeachersDto): FormGroup {
        const teacherFormArray: FormGroup[] = danceClass?.teachers ? danceClass.teachers.map(teacher => this.newTeacherForm(teacher)) : [];

        const uniqueDate: Date | undefined = danceClass?.uniqueDate ? new Date(danceClass!.uniqueDate) : undefined;

        return this.formBuilder.group({
            id: danceClass?.id,
            schoolId: schoolId ?? danceClass?.school?.id,
            name: [danceClass?.name, Validators.required],
            level: danceClass?.level,
            roomId: danceClass?.room?.id,
            dayOfWeek: [danceClass?.dayOfWeek, Validators.required],
            uniqueDate: uniqueDate,
            startTime: [danceClass?.startTime, Validators.required],
            duration: [danceClass?.duration, Validators.required],
            infoEmail: danceClass?.infoEmail,
            bookable: danceClass?.bookable,
            online: danceClass?.online,
            teachers: this.formBuilder.array(teacherFormArray)
        });
    }

    newTeacherForm(teacher?: PersonDto): FormGroup {
        return this.formBuilder.group({
            id: [teacher?.id, Validators.required]
        });
    }

    toBean(form: FormGroup): DanceClassWithTeachersDto {
        return {
            id: form.get('id')?.value,
            school: form.get('schoolId')?.value ? {id: form.get('schoolId')?.value} : undefined,
            name: form.get('name')?.value,
            level: form.get('level')?.value,
            room: form.get('roomId')?.value ? {id: form.get('roomId')?.value} : undefined,
            dayOfWeek: form.get('dayOfWeek')?.value,
            uniqueDate: form.get('uniqueDate')?.value ? this.getDate(form.get('uniqueDate')?.value) : undefined,
            startTime: form.get('startTime')?.value,
            duration: form.get('duration')?.value,
            infoEmail: form.get('infoEmail')?.value,
            bookable: form.get('bookable')?.value,
            online: form.get('online')?.value,
            teachers: form.get('teachers')?.value.map((teacher: any) => ({
                id: teacher.id
            }))
        }
    }

    private getDate(date: Date): string {
        const result = new Date();
        result.setUTCFullYear(date.getFullYear());
        result.setUTCMonth(date.getMonth(), date.getDate());
        return result.toISOString();
    }
}
