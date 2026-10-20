import {Component, computed, effect, inject, input, linkedSignal, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ConfirmationService, MessageService} from "primeng/api";
import {
    SchoolWithPeopleAndNbDaysDto,
    SchoolWithPricesDto,
    SubscriptionControllerService,
    PriceDto,
    PersonAndNbDaysDto, SchoolAndStudentsAndNbDaysDto,
    PersonControllerService
} from "sm-swagger-client";
import {Button} from "primeng/button";
import {ConfirmDialog} from "primeng/confirmdialog";
import {Select} from "primeng/select";
import {TableModule} from "primeng/table";
import {Toast} from "primeng/toast";
import {Toolbar} from "primeng/toolbar";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputNumber} from "primeng/inputnumber";
import {DatePipe} from "@angular/common";

@Component({
    selector: 'app-expirations',
    imports: [
        Button,
        ConfirmDialog,
        Select,
        TableModule,
        Toast,
        Toolbar,
        FormsModule,
        InputFrame,
        InputNumber,
        ReactiveFormsModule,
        DatePipe
    ],
    providers: [MessageService, ConfirmationService],
    templateUrl: './expirations.html',
    styleUrl: './expirations.scss',
    standalone: true
})
export class Expirations {
    route = inject(ActivatedRoute);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);
    subscriptionControllerService = inject(SubscriptionControllerService);
    personControllerService = inject(PersonControllerService);
    formBuilder = inject(FormBuilder);

    readonly schools = input.required<Array<SchoolWithPricesDto>>();
    selectedSchool = linkedSignal<SchoolWithPricesDto | undefined>(() => this.schools().length > 0 ? this.schools()[0] : undefined);
    hasSchoolWithCard = computed(() => this.schools().some(school => school.prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.Number || price.subscriptionType === SubscriptionTypeEnum.NumberOnline)));
    hasSchoolWithRegistrationOnly = computed(() => this.schools().some(school => school.prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.RegistrationOnly)));

    submitted: boolean = false;

    // Abonnements terminées depuis 3 mois
    schoolsAndPeopleWithExpiredSubscription = signal<Array<SchoolWithPeopleAndNbDaysDto> | undefined>(undefined);
    peopleWithExpiredSubscription = computed(() => this.schoolsAndPeopleWithExpiredSubscription()?.find(school => school.id === this.selectedSchool()!.id)?.peopleAndNbDays);
    selectedPeopleWithExpiredSubscription?: Array<PersonAndNbDaysDto>;
    nbDaysMinForm?: FormGroup;

    // Inscriptions bientôt expirées
    schoolsAndPeopleWithAlmostExpiredRegistration = signal<Array<SchoolWithPeopleAndNbDaysDto> | undefined>(undefined);
    peopleWithAlmostExpiredRegistration = computed(() => this.schoolsAndPeopleWithAlmostExpiredRegistration()?.find(school => school.id === this.selectedSchool()!.id)?.peopleAndNbDays);
    selectedPeopleWithAlmostExpiredRegistration?: Array<PersonAndNbDaysDto>;
    nbDaysLeftMaxForm?: FormGroup;

    constructor() {
        effect(() => {
            // Abonnements terminés
            if (this.hasSchoolWithCard()) {
                this.nbDaysMinForm = this.formBuilder.group({
                    nbDaysMin: [90, Validators.required]
                });
                this.loadExpiredSubscriptions();
            }
        });
        effect(() => {
            // Adhésions expirées
            if (this.hasSchoolWithRegistrationOnly()) {
                this.nbDaysLeftMaxForm = this.formBuilder.group({
                    nbDaysLeftMax: [30, Validators.required]
                });
                this.loadAlmostExpiredRegistrations();
            }
        });
    }

    loadExpiredSubscriptions() {
        const nbDaysMin: number = this.nbDaysMinForm!.get('nbDaysMin')!.value;
        this.subscriptionControllerService.findSchoolAndPeopleWithExpiredSubscription(nbDaysMin).subscribe((result: Array<SchoolWithPeopleAndNbDaysDto>) => {
            this.schoolsAndPeopleWithExpiredSubscription.set(result);
        });
    }

    loadAlmostExpiredRegistrations() {
        const nbDaysLeftMax: number = this.nbDaysLeftMaxForm!.get('nbDaysLeftMax')!.value;
        this.subscriptionControllerService.findSchoolAndPeopleWithAlmostExpiredRegistration(nbDaysLeftMax).subscribe((result: Array<SchoolWithPeopleAndNbDaysDto>) => {
            this.schoolsAndPeopleWithAlmostExpiredRegistration.set(result);
        })
    }

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    onDelete(person: PersonAndNbDaysDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir retirer ${person.firstName} ${person.lastName} de l'école ${this.selectedSchool!.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.personControllerService.deleteSchool(person.id!, this.selectedSchool()!.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    if (this.hasSchoolWithCard()) {
                        this.loadExpiredSubscriptions();
                    }
                    if (this.hasSchoolWithRegistrationOnly()) {
                        this.loadAlmostExpiredRegistrations();
                    }
                });
            }
        });
    }

    onSendMail() {
        if (this.selectedPeopleWithAlmostExpiredRegistration) {
            const schoolAndStudents: SchoolAndStudentsAndNbDaysDto = {
                schoolId: this.selectedSchool()!.id,
                studentsAndNbDays: this.selectedPeopleWithAlmostExpiredRegistration
            }
            this.subscriptionControllerService.sendAlmostExpiredRegistrationMail(schoolAndStudents).subscribe(() => {
                this.messageService.add({severity: 'success', summary: 'Mail', detail: 'Le mail a été envoyé avec succès'});
            });
        }
    }
}
