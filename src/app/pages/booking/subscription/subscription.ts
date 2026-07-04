import {Component, inject} from '@angular/core';
import {
    BookListDto,
    CartDto,
    CartItemDto,
    DanceClassControllerService,
    DanceClassPricesDto,
    DanceClassWithTeachersDto,
    IdNameDto,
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
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;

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
        Card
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

    school: SchoolWithPricesAndClosedDatesDto = this.route.parent!.snapshot.data['school'];
    bookList: BookListDto = this.router.currentNavigation()?.extras?.state?.['bookList'];

    danceClasses?: Array<IdNameDto>;
    danceClassPrices?: DanceClassPricesDto;
    prices?: Array<Price>;

    form: FormGroup;
    formBuilder = inject(FormBuilder);
    submitted: boolean = false;
    isTrial: boolean = true;

    constructor() {
        if (this.bookList) {
            this.danceClassControllerService.getDanceClassAdministrationFee(this.bookList.danceClassId).subscribe((result: DanceClassPricesDto) => {
                this.prices = result.prices!.map(price => ({
                    id: price.id!,
                    name: this.getPriceLabel(price),
                    trial: price.subscriptionType === SubscriptionTypeEnum.Trial
                }));
                this.danceClassPrices = result;
            });
        } else {
            this.danceClassControllerService.findDanceClassesBySchool(this.school!.id!).subscribe((danceClasses: Array<DanceClassWithTeachersDto>) => {
                this.danceClasses = danceClasses.map(danceClass => ({
                    id: danceClass.id,
                    name: this.getDanceClassLabel(danceClass)
                }));
            });
        }

        this.form = this.formBuilder.group({
            danceClassId: [null],
            price: [null, Validators.required]
        });
    }

    private getDanceClassLabel(danceClass: DanceClassWithTeachersDto): string {
        let label: string = danceClass.name;
        if (danceClass.level) {
            label += ' ' + danceClass.level;
        }
        if (danceClass.room) {
            label += ' ' + danceClass.room.name;
        }
        return label;
    }

    private getPriceLabel(price: PriceDto): string {
        let label: string = '';
        switch (price.subscriptionType) {
            case SubscriptionTypeEnum.Number:
                if (price.number === 1) {
                    label += '1 cours collectif';
                } else {
                    label += 'Carte de ' + price.number + ' cours collectifs';
                }
                break;
            case SubscriptionTypeEnum.NumberOnline:
                if (price.number === 1) {
                    label += '1 cours Zoom';
                } else {
                    label += 'Carte de ' + price.number + ' cours Zoom';
                }
                break;
            case SubscriptionTypeEnum.NumberPrivate:
                if (price.number === 1) {
                    label += '1 cours individuel';
                } else {
                    label += 'Pack initiation - ' + price.number + ' cours individuels';
                }
                break;
            case SubscriptionTypeEnum.Trial:
                label += price.number + ' cours d\'essai collectif';
                break;
            case SubscriptionTypeEnum.TrialOnline:
                label += price.number + ' cours d\'essai Zoom';
                break;
            case SubscriptionTypeEnum.Annual:
                label += 'Abonnement annuel ' + price.duration + ' mn';
                break;
        }
        label += ' - ' + price.value + ' €';
        if (price.name) {
            label += ' (' + price.name + ')';
        }
        return label;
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
                id: this.school!.id,
                name: this.school!.name!
            },
            type: 'SIMPLE_CARD',
            cartItems: [{
                objectId: selectedPrice.id,
                name: this.getPriceLabel(selectedPrice),
                quantity: 1
            }],
            successUrl: '/booking/' + this.school!.id + '/result/{CART_ID}/{SESSION_ID}',
            cancelUrl: '/booking/' + this.school!.id + '/planning'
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
                name: this.getPriceLabel(price),
                trial: price.subscriptionType === SubscriptionTypeEnum.Trial
            }));
            this.danceClassPrices = result;
        });
    }

    onPriceChange(price: Price) {
        this.isTrial = price.trial;
    }
}
