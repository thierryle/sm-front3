import {Component, inject, WritableSignal} from '@angular/core';
import {BaseEdit} from "@/pages/common/base-edit";
import {
    IdNameDto,
    PersonControllerService,
    PersonDto,
    SchoolWithPricesDto,
    SubscriptionControllerService,
    SubscriptionDto
} from "sm-swagger-client";
import {Observable} from "rxjs";
import {FormGroup, ReactiveFormsModule} from "@angular/forms";
import {map} from "rxjs/operators";
import {SubscriptionFormService} from "@/pages/service/subscription-form-service";
import {AutoComplete, AutoCompleteCompleteEvent} from "primeng/autocomplete";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import {CodeLabel, subscriptionTypes} from "@/services/referentiel-service";
import {InputText} from "primeng/inputtext";

@Component({
    selector: 'app-edit-subscription',
    imports: [
        AutoComplete,
        InputFrame,
        ReactiveFormsModule,
        Select,
        InputText
    ],
    templateUrl: './edit-subscription.html',
    styleUrl: './edit-subscription.scss',
    standalone: true
})
export class EditSubscription extends BaseEdit<SubscriptionDto> {
    subscriptionControllerService = inject(SubscriptionControllerService);
    personControllerService = inject(PersonControllerService);
    subscriptionFormService = inject(SubscriptionFormService);

    // readonly subscriptionTypes: CodeLabel[] = subscriptionTypes;
    schoolSubscriptionTypes?: CodeLabel[];

    school: WritableSignal<SchoolWithPricesDto> = this.dialogConfig.data.school;

    // Formulaires
    form: FormGroup = this.subscriptionFormService.new(this.school(), this.object());

    students?: IdNameDto[];
    filteredStudents?: IdNameDto[];

    constructor() {
        super();

        // Elèves
        this.personControllerService.findPeopleBySchoolsForAutocomplete([this.school().id!]).subscribe((people: Array<PersonDto>) => {
            this.students = people.map(person => ({
                id: person.id,
                name: `${person.firstName} ${person.lastName} (${person.email})`
            }));
            this.filteredStudents = this.students;
        });

        // Types d'abonnement
        if (this.school().prices) {
            this.schoolSubscriptionTypes = subscriptionTypes.filter(subscriptionType => this.schoolHasSubscriptionType(subscriptionType.code));
        }

        this.handleValidity();
    }

    private schoolHasSubscriptionType(subscriptionType: string): boolean {
        return this.school()!.prices!.some(price => (price.subscriptionType as string) === subscriptionType);
    }

    private handleValidity() {
        this.valid.set(this.form.valid);

        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    searchStudent(event: AutoCompleteCompleteEvent) {
        this.filteredStudents = this.students!.filter(student => student.name!.includes(event.query));
    }

    save(): Observable<boolean> {
        const subscription: SubscriptionDto = this.subscriptionFormService.toBean(this.form);
        if (this.object() === undefined) {
            return this.subscriptionControllerService.createSubscription(subscription).pipe(
                map(() => true)
            );
        }
        return this.subscriptionControllerService.updateSubscription(subscription).pipe(
            map(() => true)
        );
    }
}
