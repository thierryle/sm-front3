import {Component, inject, WritableSignal} from '@angular/core';
import {BaseEdit} from "@/pages/common/base-edit";
import {CodeLabel, EditTab, genders} from "@/services/referentiel-service";
import {FormGroup, ReactiveFormsModule} from "@angular/forms";
import {Observable} from "rxjs";
import {map} from "rxjs/operators";
import {PersonControllerService, PersonDetailDto, SchoolDetailDto} from "sm-swagger-client";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import {InputText} from "primeng/inputtext";
import {ContactFormService} from "@/pages/service/contact-form-service";
import {DatePicker} from "primeng/datepicker";

@Component({
    selector: 'app-edit-contact',
    imports: [
        ReactiveFormsModule,
        InputFrame,
        Select,
        InputText,
        DatePicker
    ],
    templateUrl: './edit-contact.html',
    styleUrl: './edit-contact.scss',
    standalone: true
})
export class EditContact extends BaseEdit<PersonDetailDto> {
    personControllerService = inject(PersonControllerService);
    contactFormService = inject(ContactFormService);

    readonly genders: CodeLabel[] = genders;

    school: WritableSignal<SchoolDetailDto | undefined> = this.dialogConfig.data.school;

    // Formulaires
    form: FormGroup = this.contactFormService.new(this.object());

    constructor() {
        super();
        this.handleValidity();
    }

    private handleValidity() {
        this.valid.set(this.form.valid);
        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    save(): Observable<boolean> {
        const personDetailDto: PersonDetailDto = this.contactFormService.toBean(this.form);
        if (this.object() === undefined) {
            personDetailDto.schoolRelations = [{
                school: {
                    id: this.school()!.id
                }
            }];
            return this.personControllerService.createContact(personDetailDto).pipe(
                map(() => true)
            );
        }
        return this.personControllerService.createContact(personDetailDto).pipe(
            map(() => true)
        );
    }
}
