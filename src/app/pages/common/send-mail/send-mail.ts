import {Component, inject, signal} from '@angular/core';
import {debounceTime, distinctUntilChanged, Observable, switchMap} from "rxjs";
import {EditorModule} from "primeng/editor";
import {FormGroup, ReactiveFormsModule} from "@angular/forms";
import {BaseEdit} from "@/pages/common/base-edit";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText} from "primeng/inputtext";
import {MailControllerService, PersonControllerService, SendMailDto} from "sm-swagger-client";
import {filter, map} from "rxjs/operators";
import {AutoComplete, AutoCompleteCompleteEvent} from "primeng/autocomplete";
import {CodeLabel} from "@/services/referentiel-service";
import {SendMailFormService} from "@/pages/service/send-mail-form-service";
import {toObservable} from "@angular/core/rxjs-interop";

@Component({
    selector: 'app-send-mail',
    imports: [EditorModule, ReactiveFormsModule, InputFrame, InputText, AutoComplete],
    templateUrl: './send-mail.html',
    standalone: true,
    styleUrl: './send-mail.scss',
})
export class SendMail extends BaseEdit<Array<string>> {
    private mailControllerService = inject(MailControllerService);
    private personControllerService = inject(PersonControllerService);
    private sendMailFormService = inject(SendMailFormService);

    form: FormGroup;
    filteredStudents: CodeLabel[] = [];
    query = signal<string>('');

    constructor() {
        super();
        this.form = this.sendMailFormService.new(!this.object());
        this.handleValidity();

        toObservable(this.query).pipe(
            debounceTime(300),
            distinctUntilChanged(),
            filter(query => query.length >= 2),
            switchMap(query =>  this.personControllerService.findPersonByToken(query))
        ).subscribe(students => {
            this.filteredStudents = students
                .filter(student => student.email && student.email !== '')
                .map(student => ({code: student.email!, label: `${student.firstName} ${student.lastName} (${student.email})`}));
        });
    }

    private handleValidity() {
        this.valid.set(this.form.valid);
        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    save(): Observable<boolean> {
        const sendMailDto: SendMailDto = this.sendMailFormService.toBean(this.form);
        if (this.object()) {
            sendMailDto.recipients = this.object();
        }
        return this.mailControllerService.send(sendMailDto).pipe(
            map(() => true)
        );
    }

    searchStudent(event: AutoCompleteCompleteEvent) {
        this.query.set(event.query);
    }
}
