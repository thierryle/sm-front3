import {Component, effect, inject} from '@angular/core';
import {FormArray, FormGroup, ReactiveFormsModule} from "@angular/forms";
import {InputText} from "primeng/inputtext";
import {Select} from "primeng/select";
import {DatePicker} from "primeng/datepicker";
import {Button} from "primeng/button";
import {UploadImage} from "@/pages/common/upload-image/upload-image";
import {Password} from "primeng/password";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {
    ImageControllerService,
    ImageDetailDto,
    SchoolControllerService,
    SchoolWithPricesAndClosedDatesDto,
    StripeKeysDto
} from "sm-swagger-client";
import {
    annualSubscriptionTypes,
    cardSubscriptionTypes,
    CodeLabel,
    EditTab,
    privateSubscriptionTypes,
    registrationOnlySubscriptionTypes,
    trialSubscriptionTypes
} from "@/services/referentiel-service";
import {EMPTY, Observable, tap} from "rxjs";
import {map} from "rxjs/operators";
import {SchoolFormService} from "@/pages/service/school-form-service";
import {InputNumber} from "primeng/inputnumber";
import {BaseEdit} from "@/pages/common/base-edit";
import {Checkbox} from "primeng/checkbox";

@Component({
    selector: 'app-edit-school',
    imports: [
        ReactiveFormsModule,
        InputText,
        Select,
        Button,
        UploadImage,
        Password,
        InputFrame,
        DatePicker,
        InputNumber,
        Checkbox
    ],
    templateUrl: './edit-school.html',
    standalone: true,
    styleUrl: './edit-school.scss'
})
export class EditSchool extends BaseEdit<SchoolWithPricesAndClosedDatesDto> {
    schoolControllerService = inject(SchoolControllerService);
    imageControllerService = inject(ImageControllerService);
    schoolFormService = inject(SchoolFormService);

    readonly cardSubscriptionTypes: CodeLabel[] = cardSubscriptionTypes;
    readonly trialSubscriptionTypes: CodeLabel[] = trialSubscriptionTypes;
    readonly privateSubscriptionTypes: CodeLabel[] = privateSubscriptionTypes;
    readonly annualSubscriptionTypes: CodeLabel[] = annualSubscriptionTypes;
    readonly registrationOnlySubscriptionTypes = registrationOnlySubscriptionTypes;

    // Formulaires
    form: FormGroup = this.schoolFormService.new(this.object());
    imageForm: FormGroup = this.schoolFormService.newImageForm();
    stripeForm: FormGroup = this.schoolFormService.newStripeForm(this.object());

    constructor() {
        super();
        this.handleValidity();
    }

    private handleValidity() {
        this.valid.set(this.form.valid);

        // Choix de l'onglet dans le header
        effect(() => {
            switch (this.tab()) {
                case EditTab.Infos:
                    this.valid.set(this.form.valid);
                    break;
                case EditTab.Image:
                    this.valid.set(this.imageForm.valid);
                    break;
                case EditTab.Password:
                    this.valid.set(this.stripeForm.valid);
                    break;
                default:
                    break;
            }
        });

        this.form.statusChanges.subscribe(status => this.checkStatus(EditTab.Infos, status));
        this.imageForm.statusChanges.subscribe(status => this.checkStatus(EditTab.Image, status));
        this.stripeForm.statusChanges.subscribe(status => this.checkStatus(EditTab.Password, status));
    }

    save(): Observable<any> {
        switch (this.tab()) {
            case EditTab.Infos:
                const schoolDto: SchoolWithPricesAndClosedDatesDto = this.schoolFormService.toBean(this.form);
                if (this.object() === undefined) {
                    return this.schoolControllerService.createSchool(schoolDto).pipe(
                        tap(result => {
                            this.object.set(result);
                            this.schoolFormService.updateSchoolId(this.form, this.object()!.id);
                            this.tab.set(EditTab.Image)
                        }),
                        map(() => false)
                    );
                }
                return this.schoolControllerService.updateSchool(schoolDto).pipe(
                    map(() => true)
                );
            case EditTab.Image:
                const image: ImageDetailDto = this.schoolFormService.toImageBean(this.imageForm);
                if (this.creating) {
                    // En création, on ne ferme pas immédiatement la modale
                    return this.imageControllerService.setSchoolLogo(this.object()!.id!, image).pipe(
                        tap(result => {
                            this.object.update(value => ({...value!, thumbnail: image}));
                            this.tab.set(EditTab.Password);
                        }),
                        map(() => false)
                    );
                }
                return this.imageControllerService.setSchoolLogo(this.object()!.id!, image).pipe(
                    map(() => true)
                );
            case EditTab.Password:
                const stripe: StripeKeysDto = this.schoolFormService.toStripeBean(this.stripeForm);
                return this.schoolControllerService.updateStripe(this.object()!.id!, stripe).pipe(
                    map(() => true)
                );
            default:
                return EMPTY;
        }
    }

    // Dates de fermeture

    get closedDates(): FormArray {
        return this.form?.get('closedDates') as FormArray;
    }

    addClosedDate() {
        this.closedDates.push(this.schoolFormService.newClosedDatesForm());
    }

    deleteClosedDate(index: number) {
        this.closedDates.removeAt(index);
    }

    isClosedDateInvalid(controlName: string, index: number): boolean {
        const control = this.form?.get(`closedDates.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    // Tarifs des cartes

    get cardPrices(): FormArray {
        return this.form?.get('cardPrices') as FormArray;
    }

    addCardPrice() {
        this.cardPrices.push(this.schoolFormService.newCardPriceForm());
    }

    deleteCardPrice(index: number) {
        this.cardPrices.removeAt(index);
    }

    isCardPriceInvalid(controlName: string, index: number): boolean {
        const control = this.form?.get(`cardPrices.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    // Tarifs des cours d'essai

    get trialPrices(): FormArray {
        return this.form?.get('trialPrices') as FormArray;
    }

    addTrialPrice() {
        this.trialPrices.push(this.schoolFormService.newTrialPriceForm());
    }

    deleteTrialPrice(index: number) {
        this.trialPrices.removeAt(index);
    }

    isTrialPriceInvalid(controlName: string, index: number): boolean {
        const control = this.form?.get(`trialPrices.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    // Tarifs des cours particuliers

    get privatePrices(): FormArray {
        return this.form?.get('privatePrices') as FormArray;
    }

    addPrivatePrice() {
        this.privatePrices.push(this.schoolFormService.newPrivatePriceForm());
    }

    deletePrivatePrice(index: number) {
        this.privatePrices.removeAt(index);
    }

    isPrivatePriceInvalid(controlName: string, index: number): boolean {
        const control = this.form?.get(`privatePrices.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    // Tarifs des cours à l'année

    get annualPrices(): FormArray {
        return this.form?.get('annualPrices') as FormArray;
    }

    addAnnualPrice() {
        this.annualPrices.push(this.schoolFormService.newAnnualPriceForm());
    }

    deleteAnnualPrice(index: number) {
        this.annualPrices.removeAt(index);
    }

    isAnnualPriceInvalid(controlName: string, index: number): boolean {
        const control = this.form?.get(`annualPrices.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    // Tarifs adhésion uniquement

    get registrationOnlyPrices(): FormArray {
        return this.form?.get('registrationOnlyPrices') as FormArray;
    }

    addRegistrationOnlyPrice() {
        this.registrationOnlyPrices.push(this.schoolFormService.newRegistrationOnlyPriceForm());
    }

    deleteRegistrationOnlyPrice(index: number) {
        this.registrationOnlyPrices.removeAt(index);
    }

    isRegistrationOnlyPriceInvalid(controlName: string, index: number): boolean {
        const control = this.form?.get(`registrationOnlyPrices.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }
}
