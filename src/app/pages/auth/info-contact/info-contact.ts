import {Component, inject} from '@angular/core';
import {FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {ContactDto, MailControllerService} from "sm-swagger-client";
import {InfoContactFormService} from "@/pages/service/info-contact-form-service";
import {BaseForm} from "@/pages/common/base-form";
import {AppFloatingConfigurator} from "@/layout/component/app.floatingconfigurator";
import {Button} from "primeng/button";
import {GradientCard} from "@/pages/common/gradient-card/gradient-card";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText} from "primeng/inputtext";
import {Message} from "primeng/message";

@Component({
    selector: 'app-info-contact',
    standalone: true,
    imports: [
        Button,
        FormsModule,
        GradientCard,
        InputFrame,
        InputText,
        ReactiveFormsModule,
        Message
    ],
    templateUrl: './info-contact.html',
    styleUrl: './info-contact.scss',
})
export class InfoContact extends BaseForm {
    private infoContactFormService = inject(InfoContactFormService);
    private mailControllerService = inject(MailControllerService)
    form: FormGroup;
    sent: boolean = false;

    constructor() {
        super();
        this.form = this.infoContactFormService.new();
    }

    send() {
        this.submitted = true;
        if (this.form.valid) {
            const contactDto: ContactDto = this.infoContactFormService.toBean(this.form);
            contactDto.webSite = 'danceschool.fr';
            this.mailControllerService.contact(contactDto).subscribe(() => {
                this.submitted = false;
                this.sent = true;
                this.form.reset();
            });
        }
    }
}
