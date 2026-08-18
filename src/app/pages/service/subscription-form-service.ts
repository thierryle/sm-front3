import {inject, Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {SubscriptionDto, SchoolWithPricesDto} from "sm-swagger-client";

@Injectable({
  providedIn: 'root'
})
export class SubscriptionFormService {
    private formBuilder = inject(FormBuilder);

    new(school: SchoolWithPricesDto, subscription?: SubscriptionDto): FormGroup {
        return this.formBuilder.group({
            id: subscription?.id,
            school: school,
            personId: [subscription?.person?.id, Validators.required],
            type: [subscription?.type, Validators.required],
            number: [subscription?.number, Validators.required]
        });
    }

    toBean(form: FormGroup): SubscriptionDto {
        return {
            id: form.get('id')?.value,
            school: form.get('school')!.value,
            person:  {id: form.get('personId')!.value},
            type: form.get('type')?.value,
            number: form.get('number')?.value
        }
    }
}
