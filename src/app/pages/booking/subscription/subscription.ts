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

    danceClasses: Array<IdNameDto> | undefined;
    danceClassPrices: DanceClassPricesDto | undefined;
    prices: Array<IdNameDto> | undefined;

    form: FormGroup;
    formBuilder = inject(FormBuilder);
    submitted: boolean = false;

    constructor() {
        if (this.bookList) {
            this.danceClassControllerService.getDanceClassAdministrationFee(this.bookList.danceClassId).subscribe((result: DanceClassPricesDto) => {
                this.prices = result.prices!.map(price => ({
                    id: price.id,
                    name: this.getPriceLabel(price)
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
            case 'NUMBER':
                if (price.number === 1) {
                    label += '1 cours collectif';
                } else {
                    label += 'Carte de ' + price.number + ' cours collectifs';
                }
                break;
            case 'NUMBER_ONLINE':
                if (price.number === 1) {
                    label += '1 cours Zoom';
                } else {
                    label += 'Carte de ' + price.number + ' cours Zoom';
                }
                break;
            case 'NUMBER_PRIVATE':
                if (price.number === 1) {
                    label += '1 cours individuel';
                } else {
                    label += 'Pack initiation - ' + price.number + ' cours individuels';
                }
                break;
            case 'TRIAL':
                label += price.number + ' cours d\'essai collectif';
                break;
            case 'TRIAL_ONLINE':
                label += price.number + ' cours d\'essai Zoom';
                break;
            case 'ANNUAL':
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
            const priceId: number = this.form.get('price')!.value;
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
        console.log('danceClass : ' , danceClassId);
        this.danceClassControllerService.getDanceClassAdministrationFee(danceClassId).subscribe((result: DanceClassPricesDto) => {
            this.prices = result.prices!.map(price => ({
                id: price.id,
                name: this.getPriceLabel(price)
            }));
            this.danceClassPrices = result;
        });
    }
}
