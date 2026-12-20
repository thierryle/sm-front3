import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {
    EventOptionDto,
    EventServDto,
    EventServTimeDto,
    EventWithTeachersDto,
    ImageDetailDto,
    PersonDto
} from "sm-swagger-client";
import {DateUtil} from "@/services/date-util";

@Injectable({
  providedIn: 'root'
})
export class EventFormService {
    private formBuilder = inject(FormBuilder);
    private dateUtil = inject(DateUtil);

    new(schoolId?: number, event?: EventWithTeachersDto): FormGroup {
        const teacherFormArray: FormGroup[] = event?.teachers ? event.teachers.map(teacher => this.newTeacherForm(teacher)) : [];
        const optionFormArray: FormGroup[] = event?.options ? event.options.map(option => this.newOptionForm(option)) : [];
        const serviceFormArray: FormGroup[] = event?.services ? event.services.map(service => this.newServiceForm(service)) : [];
        const timeFormArray: FormGroup[] = event?.times ? event.times.map(time => this.newTimeForm(time)) : [];

        const startDate: Date | undefined = event?.startDate ? new Date(event!.startDate) : undefined;
        const startTime: string | undefined = startDate ? this.dateUtil.getTime(startDate) : undefined;

        const endDate: Date | undefined = event?.endDate ? new Date(event!.endDate) : undefined;
        const endTime: string | undefined = endDate ? this.dateUtil.getTime(endDate) : undefined;

        const bookingDeadline: Date | undefined = event?.bookingDeadline ? new Date(event!.bookingDeadline) : undefined;

        return this.formBuilder.group({
            id: event?.id,
            schoolId: schoolId ?? event?.school?.id,
            name: [event?.name, Validators.required],
            restriction: [event?.restriction, Validators.required],
            roomId: event?.room?.id,
            address: event?.address,
            description: [event?.description, Validators.required],
            startDate: [startDate, Validators.required],
            startTime: [startTime, Validators.required],
            endDate: [endDate, Validators.required],
            endTime: [endTime, Validators.required],
            bookingDeadline: bookingDeadline,
            price: event?.price,
            subscriberPrice: event?.subscriberPrice,
            maxStudents: event?.maxStudents,
            maxStudentsPerRegistration: event?.maxStudentsPerRegistration,
            teachers: this.formBuilder.array(teacherFormArray),
            options: this.formBuilder.array(optionFormArray),
            services: this.formBuilder.array(serviceFormArray),
            times: this.formBuilder.array(timeFormArray)
        });
    }

    // updateSchoolId(form: FormGroup, schoolId: number) {
    //     form.get('schoolId')?.patchValue(schoolId, {onlySelf:true, emitEvent:false});
    // }

    updateEndDate(form: FormGroup, endDate: Date) {
        form.get('endDate')?.patchValue(endDate, {onlySelf:true, emitEvent:false});
    }

    newTeacherForm(teacher?: PersonDto): FormGroup {
        return this.formBuilder.group({
            id: [teacher?.id, Validators.required]
        });
    }

    newOptionForm(option?: EventOptionDto): FormGroup {
        return this.formBuilder.group({
            id: option?.id,
            description: [option?.description, Validators.required],
            price: option?.price
        });
    }

    newServiceForm(service?: EventServDto): FormGroup {
        return this.formBuilder.group({
            id: service?.id,
            name: [service?.name, Validators.required],
            provider: [service?.provider, Validators.required],
            price: service?.price
        });
    }

    newTimeForm(time?: EventServTimeDto): FormGroup {
        return this.formBuilder.group({
            id: time?.id,
            startTime: [time?.startTime, Validators.required]
        });
    }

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
            startDate: this.dateUtil.getDateAndTime(form.get('startDate')?.value, form.get('startTime')?.value),
            endDate: this.dateUtil.getDateAndTime(form.get('endDate')?.value, form.get('endTime')?.value),
            bookingDeadline: form.get('bookingDeadline')?.value ? this.dateUtil.getDateAndTime(form.get('bookingDeadline')?.value) : undefined,
            price: form.get('price')?.value,
            subscriberPrice: form.get('subscriberPrice')?.value,
            maxStudents: form.get('maxStudents')?.value,
            maxStudentsPerRegistration: form.get('maxStudentsPerRegistration')?.value,
            teachers: form.get('teachers')?.value.map((teacher: any) => ({
                id: teacher.id
            })),
            options: form.get('options')?.value.map((option: any) => ({
                id: option.id,
                description: option.description,
                price: option.price
            })),
            services: form.get('services')?.value.map((service: any) => ({
                id: service.id,
                name: service.name,
                provider: service.provider,
                price: service.price
            })),
            times: form.get('times')?.value.map((time: any) => ({
                id: time.id,
                startTime: time.startTime
            }))
        }
    }

    toImageBean(form: FormGroup): ImageDetailDto {
        return {
            name: form.get('name')?.value,
            contentType: form.get('contentType')?.value,
            data: form.get('data')?.value
        }
    }

    // private getDateAndTime(date: Date, time: string): string {
    //     const tokens: number[] = time.split(':').map(token => +token);
    //
    //     const result = new Date();
    //     result.setUTCFullYear(date.getFullYear());
    //     result.setUTCMonth(date.getMonth(), date.getDate());
    //     result.setUTCHours(tokens[0], tokens[1], 0);
    //     return result.toISOString();
    // }
    //
    // private getTime(date: Date): string {
    //     return date.getHours().toString().padStart(2, '0') + ':' + date.getMinutes().toString().padStart(2, '0');
    // }
    //
    // private getDate(date: Date): string {
    //     const result = new Date();
    //     result.setUTCFullYear(date.getFullYear());
    //     result.setUTCMonth(date.getMonth(), date.getDate());
    //     return result.toISOString();
    // }
}
