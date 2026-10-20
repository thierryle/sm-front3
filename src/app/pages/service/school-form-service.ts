import {inject, Injectable} from '@angular/core';
import {AbstractControl, AsyncValidatorFn, FormBuilder, FormGroup, Validators} from "@angular/forms";
import {
    ClosedDateDto,
    ImageDetailDto, PriceDto,
    SchoolControllerService,
    SchoolWithPricesAndClosedDatesDto,
    StripeKeysDto
} from "sm-swagger-client";
import {map} from "rxjs/operators";
import {of} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class SchoolFormService {
    formBuilder = inject(FormBuilder);
    schoolControllerService = inject(SchoolControllerService);

    new(school?: SchoolWithPricesAndClosedDatesDto): FormGroup {
        const cardPriceFormArray: FormGroup[] = school?.prices ? school.prices.filter(price => price.subscriptionType === 'NUMBER' || price.subscriptionType === 'NUMBER_ONLINE')
            .map(price => this.newCardPriceForm(price)) : [];

        const trialPriceFormArray: FormGroup[] = school?.prices ? school.prices.filter(price => price.subscriptionType === 'TRIAL' || price.subscriptionType === 'TRIAL_ONLINE')
            .map(price => this.newTrialPriceForm(price)) : [];

        const privatePriceFormArray: FormGroup[] = school?.prices ? school.prices.filter(price => price.subscriptionType === 'NUMBER_PRIVATE')
            .map(price => this.newPrivatePriceForm(price)) : [];

        const annualPriceFormArray: FormGroup[] = school?.prices ? school.prices.filter(price => price.subscriptionType === 'ANNUAL')
            .map(price => this.newAnnualPriceForm(price)) : [];

        const registrationOnlyPriceFormArray: FormGroup[] = school?.prices ? school.prices.filter(price => price.subscriptionType === 'REGISTRATION_ONLY')
            .map(price => this.newRegistrationOnlyPriceForm(price)) : [];

        const closedDatesForm: FormGroup[] = school?.closedDates ? school.closedDates.map(closedDate => this.newClosedDatesForm(closedDate)) : [];

        return this.formBuilder.group({
            id: school?.id,
            name: [school?.name, Validators.required],
            code: [school?.code],
            email: [school?.email, {validators: Validators.email, asyncValidators: this.emailValidator(school?.id), updateOn: 'blur'}],
            phoneNumber: [school?.phoneNumber],
            address: [school?.address],
            webSite: [school?.webSite],
            cguAddress: [school?.cguAddress],
            onlineCguAddress: [school?.onlineCguAddress],
            cgvAddress: [school?.cgvAddress],
            internalRegulations: [school?.internalRegulations],
            administrationFee: [school?.administrationFee],
            cardAdministrationFee: [school?.cardAdministrationFee],
            replayPrice: [school?.replayPrice],
            cardDuration: [school?.cardDuration],
            bookingStartDate: [school?.bookingStartDate ? new Date(school.bookingStartDate) : null],
            bookingEndDate: [school?.bookingEndDate ? new Date(school.bookingEndDate) : null],
            closedDates: this.formBuilder.array(closedDatesForm),
            cardPrices: this.formBuilder.array(cardPriceFormArray),
            trialPrices: this.formBuilder.array(trialPriceFormArray),
            privatePrices: this.formBuilder.array(privatePriceFormArray),
            annualPrices: this.formBuilder.array(annualPriceFormArray),
            registrationOnlyPrices: this.formBuilder.array(registrationOnlyPriceFormArray)
        });
    }

    updateSchoolId(form: FormGroup, schoolId: number | undefined) {
        form.get('id')?.patchValue(schoolId, {onlySelf:true, emitEvent:false});
        form.get('email')?.setAsyncValidators(this.emailValidator(schoolId));
    }

    emailValidator(schoolId: number | undefined): AsyncValidatorFn {
        return (control: AbstractControl) => {
            if (!control.value || !(control.value as string).includes('@') || control.pristine) {
                return of(null);
            }
            return this.schoolControllerService.findSchoolIdByEmail(control.value).pipe(
                map((foundSchoolnId: number) => {
                    if (foundSchoolnId) {
                        // Adresse e-mail trouvée : appartient-elle à l'école en cours de modification ?
                        if (schoolId && foundSchoolnId === schoolId) {
                            return null;
                        }
                        return {"emailExists": true};
                    }
                    return null;
                })
            );
        }
    }

    newCardPriceForm(price?: PriceDto): FormGroup {
        return this.formBuilder.group({
            subscriptionType: [price?.subscriptionType, Validators.required],
            number: [price?.number, Validators.required],
            value: [price?.value, Validators.required],
            name: [price?.name]
        });
    }

    newTrialPriceForm(price?: PriceDto): FormGroup {
        return this.formBuilder.group({
            subscriptionType: [price?.subscriptionType, Validators.required],
            number: [price?.number, Validators.required],
            value: [price?.value, Validators.required]
        });
    }

    newPrivatePriceForm(price?: PriceDto): FormGroup {
        return this.formBuilder.group({
            subscriptionType: [price?.subscriptionType, Validators.required],
            number: [price?.number, Validators.required],
            value: [price?.value, Validators.required],
            name: [price?.name]
        });
    }

    newAnnualPriceForm(price?: PriceDto): FormGroup {
        return this.formBuilder.group({
            subscriptionType: [price?.subscriptionType, Validators.required],
            duration: [price?.duration, Validators.required],
            rank: [price?.number, Validators.required],
            value: [price?.value, Validators.required]
        });
    }

    newRegistrationOnlyPriceForm(price?: PriceDto): FormGroup {
        return this.formBuilder.group({
            subscriptionType: [price?.subscriptionType, Validators.required],
            name: [price?.name, Validators.required],
            attachment: [price?.attachment],
            newcomer: [price?.newcomer],
            value: [price?.value, Validators.required]
        });
    }

    newClosedDatesForm(closedDate?: ClosedDateDto): FormGroup {
        return this.formBuilder.group({
            date: [closedDate?.date, Validators.required]
        });
    }

    newStripeForm(school?: SchoolWithPricesAndClosedDatesDto): FormGroup {
        return this.formBuilder.group({
            publicKey: [school?.stripePublicKey, Validators.required],
            privateKey: [null, Validators.required]
        });
    }

    newImageForm(): FormGroup {
        return this.formBuilder.group({
            name: [null, Validators.required],
            contentType: [null, Validators.required],
            data: [null, Validators.required],
        });
    }

    toBean(form: FormGroup): SchoolWithPricesAndClosedDatesDto {
        const cardPrices: PriceDto[] = form.get('cardPrices')?.value.map((cardPrice: any)=> ({
            subscriptionType: cardPrice.subscriptionType,
            number: cardPrice.number,
            value: cardPrice.value,
            name: cardPrice.name
        }));

        const trialPrices: PriceDto[] = form.get('trialPrices')?.value.map((cardPrice: any)=> ({
            subscriptionType: cardPrice.subscriptionType,
            number: cardPrice.number,
            value: cardPrice.value
        }));

        const privatePrices: PriceDto[] = form.get('privatePrices')?.value.map((privatePrice: any)=> ({
            subscriptionType: privatePrice.subscriptionType,
            number: privatePrice.number,
            value: privatePrice.value,
            name: privatePrice.name
        }));

        const annualPrices: PriceDto[] = form.get('annualPrices')?.value.map((annualPrice: any)=> ({
            subscriptionType: annualPrice.subscriptionType,
            duration: annualPrice.duration,
            number: annualPrice.rank,
            value: annualPrice.value
        }));

        const registrationOnlyPrices: PriceDto[] = form.get('registrationOnlyPrices')?.value.map((registrationOnlyPrice: any)=> ({
            subscriptionType: registrationOnlyPrice.subscriptionType,
            name: registrationOnlyPrice.name,
            value: registrationOnlyPrice.value,
            attachment: registrationOnlyPrice.attachment,
            newcomer: registrationOnlyPrice.newcomer
        }));

        return {
            id: form.get('id')?.value,
            name: form.get('name')?.value,
            code: form.get('code')?.value,
            email: form.get('email')?.value,
            phoneNumber: form.get('phoneNumber')?.value,
            address: form.get('address')?.value,
            webSite: form.get('webSite')?.value,
            cguAddress: form.get('cguAddress')?.value,
            onlineCguAddress: form.get('onlineCguAddress')?.value,
            cgvAddress: form.get('cgvAddress')?.value,
            internalRegulations: form.get('internalRegulations')?.value,
            administrationFee: form.get('administrationFee')?.value,
            cardAdministrationFee: form.get('cardAdministrationFee')?.value,
            replayPrice: form.get('replayPrice')?.value,
            cardDuration: form.get('cardDuration')?.value,
            bookingStartDate: form.get('bookingStartDate')?.value,
            bookingEndDate: form.get('bookingEndDate')?.value,
            prices: [...cardPrices, ...trialPrices, ...privatePrices, ...annualPrices, ...registrationOnlyPrices]
        }
    }

    toStripeBean(form: FormGroup): StripeKeysDto {
        return {
            publicKey: form.get('publicKey')?.value,
            privateKey: form.get('privateKey')?.value
        }
    }

    toImageBean(form: FormGroup): ImageDetailDto {
        return {
            name: form.get('name')?.value,
            contentType: form.get('contentType')?.value,
            data: form.get('data')?.value
        }
    }
}
