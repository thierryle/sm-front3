import {Component, inject, signal} from '@angular/core';
import {
    BookListDto,
    CartDto,
    CartItemDto,
    DanceClassControllerService,
    DanceClassPricesDto,
    DanceClassWithTeachersDto,
    PriceDto,
    SchoolWithPricesAndClosedDatesDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {ActivatedRoute, Router} from "@angular/router";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import {Button} from "primeng/button";
import {Card} from "primeng/card";
import {ReferentielService, STRUCTURE_PATH} from "@/services/referentiel-service";
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {Checkbox} from "primeng/checkbox";

interface Price {
    id: number,
    name: string,
    trial: boolean
}

@Component({
    selector: 'app-subscription',
    imports: [
        FormsModule,
        InputFrame,
        ReactiveFormsModule,
        Select,
        Button,
        Card,
        DanceClass2Pipe,
        Checkbox
    ],
    templateUrl: './subscription.html',
    styleUrl: './subscription.scss',
    standalone: true
})
export class Subscription {
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private danceClassControllerService = inject(DanceClassControllerService);
    private stripeControllerService = inject(StripeControllerService);
    private referentielService = inject(ReferentielService);

    school = signal<SchoolWithPricesAndClosedDatesDto>(this.route.parent!.snapshot.data['school']);
    bookList: BookListDto = this.router.currentNavigation()?.extras?.state?.['bookList'];

    danceClasses?: Array<DanceClassWithTeachersDto>;
    danceClassPrices?: DanceClassPricesDto;
    prices?: Array<Price>;

    form: FormGroup;
    formBuilder = inject(FormBuilder);
    submitted: boolean = false;
    isTrial = signal<boolean>(true);

    constructor() {
        if (this.bookList) {
            this.danceClassControllerService.getDanceClassAdministrationFee(this.bookList.danceClassId).subscribe((result: DanceClassPricesDto) => {
                this.prices = result.prices!.map(price => ({
                    id: price.id!,
                    name: this.referentielService.getPriceLabel(price),
                    trial: price.subscriptionType === SubscriptionTypeEnum.Trial
                }));
                this.danceClassPrices = result;
            });
        } else {
            this.danceClassControllerService.findDanceClassesBySchool(this.school()!.id!).subscribe((danceClasses: Array<DanceClassWithTeachersDto>) => {
                this.danceClasses = danceClasses;
            });
        }

        this.form = this.formBuilder.group({
            danceClassId: [null],
            price: [null, Validators.required],
            cgvChecked: [null, this.school().cgvAddress ? Validators.requiredTrue : null]
        });
    }

    validate() {
        if (this.form.valid) {
            const priceId: number = this.form.get('price')!.value.id;
            const seletedPrice: PriceDto | undefined = this.danceClassPrices!.prices!.find(price => price.id === priceId);
            if (seletedPrice) {
                this.prepareCardPayment(seletedPrice);
            }
        }
    }

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    private prepareCardPayment(selectedPrice: PriceDto) {
        const cartDto: CartDto = {
            school: {
                id: this.school()!.id,
                name: this.school()!.name!
            },
            type: 'SIMPLE_CARD',
            subscriptionType: selectedPrice.subscriptionType,
            cartItems: [{
                objectId: selectedPrice.id,
                name: this.referentielService.getPriceLabel(selectedPrice),
                quantity: 1
            }],
            successUrl: `/${STRUCTURE_PATH}/${this.school()!.id}/result/{CART_ID}/{SESSION_ID}`,
            cancelUrl: `/${STRUCTURE_PATH}/${this.school()!.id}`,
        };

        if (this.bookList) {
            this.bookList.danceClassDates!.forEach((pDate: string) => {
                const date = new Date(pDate);
                date.setHours(12, 0);
                const cartItem: CartItemDto = {
                    objectId: this.bookList.danceClassId,
                    name: this.danceClassPrices!.danceClass!.name,
                    quantity: 0,
                    date: pDate
                };
                cartDto.cartItems!.push(cartItem);
            });
        }

        this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
            console.log('URL Stripe : ' + sessionIdDto.url);
            window.location.href = sessionIdDto.url!;
        });
    }

    onDanceClassChange(danceClassId: number) {
        this.danceClassControllerService.getDanceClassAdministrationFee(danceClassId).subscribe((result: DanceClassPricesDto) => {
            this.prices = result.prices!.map(price => ({
                id: price.id!,
                name: this.referentielService.getPriceLabel(price),
                trial: price.subscriptionType === SubscriptionTypeEnum.Trial
            }));
            this.danceClassPrices = result;
        });
    }

    onPriceChange(price: Price) {
        this.isTrial.set(price.trial);
    }
}
