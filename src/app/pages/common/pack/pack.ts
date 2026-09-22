import {Component, inject, input, OnInit} from '@angular/core';
import {
    CartDto,
    IdNameDto,
    PriceDto,
    SchoolWithPricesAndClosedDatesDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {ReferentielService, STRUCTURE_PATH} from "@/services/referentiel-service";
import {Button} from "primeng/button";
import {Card} from "primeng/card";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Select} from "primeng/select";
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;

@Component({
    selector: 'app-pack',
    imports: [
        Button,
        Card,
        FormsModule,
        InputFrame,
        ReactiveFormsModule,
        Select
    ],
    templateUrl: './pack.html',
    styleUrl: './pack.scss',
    standalone: true
})
export class Pack implements OnInit {
    school = input.required<SchoolWithPricesAndClosedDatesDto>();
    private stripeControllerService = inject(StripeControllerService);
    private referentielService = inject(ReferentielService);
    // private router = inject(Router);
    // private route = inject(ActivatedRoute);
    form: FormGroup;
    formBuilder = inject(FormBuilder);
    submitted: boolean = false;
    prices?: Array<IdNameDto>;

    constructor() {
        this.form = this.formBuilder.group({
            price: [null, Validators.required]
        });
    }

    ngOnInit(): void {
        this.prices = this.school().prices?.filter(price => price.subscriptionType === SubscriptionTypeEnum.NumberPrivate)
            .map(price => ({
                id: price.id!,
                name: this.referentielService.getPriceLabel(price)
            }));
    }

    validate() {
        if (this.form.valid) {
            const seletedPrice: IdNameDto = this.form.get('price')!.value;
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

    private prepareCardPayment(selectedPrice: IdNameDto) {
        const cartDto: CartDto = {
            school: {
                id: this.school().id,
                name: this.school().name
            },
            type: 'SIMPLE_PRIVATE',
            cartItems: [{
                objectId: selectedPrice.id,
                name: selectedPrice.name,
                quantity: 1
            }],
            successUrl: `/${STRUCTURE_PATH}/${this.school().id}/result/{CART_ID}/{SESSION_ID}`,
            cancelUrl: `/${STRUCTURE_PATH}/${this.school().id}/planning`
        };

        this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
            window.location.href = sessionIdDto.url!;
        });
    }
}
