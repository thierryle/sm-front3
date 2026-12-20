import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {PrivateSessionClassInstanceDto, PrivateSessionDto} from "sm-swagger-client";
import {DateUtil} from "@/services/date-util";

@Injectable({
  providedIn: 'root'
})
export class PrivateSessionClassInstanceFormService {
    private formBuilder = inject(FormBuilder);
    private dateUtil = inject(DateUtil);

    new(date: Date, privateSessionId: number, privateSessionClassInstance?: PrivateSessionClassInstanceDto): FormGroup {
        // const date: Date | undefined = privateSessionClassInstance?.date ? new Date(privateSessionClassInstance!.date) : undefined;
        // const time: string | undefined = date ? this.getTime(date) : undefined;
        const time: string = this.dateUtil.getTime(date);

        return this.formBuilder.group({
            id: privateSessionClassInstance?.id,
            privateSessionId: privateSessionId,
            privateSessionClassId: [privateSessionClassInstance?.privateSessionClass?.id, Validators.required],
            date: [date, Validators.required],
            time: [time, Validators.required],
            studentId: [privateSessionClassInstance?.student?.id, Validators.required]
        });
    }

    toBean(form: FormGroup): PrivateSessionClassInstanceDto {
        return {
            id: form.get('id')?.value,
            privateSessionClass: {
                id: form.get('privateSessionClassId')!.value,
                privateSession: {id: form.get('privateSessionId')!.value}
            },
            date: this.dateUtil.getDateAndTime(form.get('date')?.value, form.get('time')?.value),
            student: {id: form.get('studentId')?.value}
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

    // private getDate(date: Date): string {
    //     const result = new Date();
    //     result.setUTCFullYear(date.getFullYear());
    //     result.setUTCMonth(date.getMonth(), date.getDate());
    //     return result.toISOString();
    // }
}
