import {Component, inject} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {SecurityService} from "@/security/security-service";
import {
    CartDto,
    PersonBasicInfosDto,
    PersonControllerService,
    PersonDetailDto,
    PriceDto,
    RegisterDto,
    SchoolWithPricesAndClosedDatesDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators} from "@angular/forms";
import {CodeLabel, genders} from "@/services/referentiel-service";
import {existingActiveEmailValidator} from "@/validators/existing-active-email.validator";
import {passwordMatchValidator} from "@/validators/password-match.validator";
import {Button} from "primeng/button";
import {DatePicker} from "primeng/datepicker";
import {GradientCard} from "@/pages/common/gradient-card/gradient-card";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText} from "primeng/inputtext";
import {Message} from "primeng/message";
import {Password} from "primeng/password";
import {Select} from "primeng/select";
import {RadioButton} from "primeng/radiobutton";
import {UserPrincipal} from "@/security/user-principal";

@Component({
    selector: 'app-register-with-fee',
    imports: [
        Button,
        DatePicker,
        GradientCard,
        InputFrame,
        InputText,
        Message,
        Password,
        ReactiveFormsModule,
        Select,
        RadioButton
    ],
    templateUrl: './register-with-fee.html',
    styleUrl: './register-with-fee.scss',
    standalone: true
})
export class RegisterWithFee {
    private route = inject(ActivatedRoute);
    private securityService = inject(SecurityService);
    private stripeControllerService = inject(StripeControllerService);
    private personControllerService = inject(PersonControllerService);

    formBuilder = inject(FormBuilder);
    registerForm: FormGroup | undefined;
    renewForm: FormGroup | undefined;
    submitted: boolean = false;
    authError: boolean = false;
    school: SchoolWithPricesAndClosedDatesDto = this.route.parent!.snapshot.data['school'];
    user: UserPrincipal | null = this.route.parent!.snapshot.data['user'];
    person: PersonDetailDto | undefined;
    prices: PriceDto[] | undefined;

    readonly genders: CodeLabel[] = genders;

    constructor() {
        if (this.school.prices) {
            this.prices = this.school.prices.filter(price => price.subscriptionType === 'REGISTRATION_ONLY');
        }
        if (this.user) {
            this.personControllerService.findConnectedPerson().subscribe((person: PersonDetailDto)=> {
                this.person = person;
                this.renewForm = this.formBuilder.group({
                    address: [person.address, Validators.required],
                    selectedPrice: [null, Validators.required]
                });
            });
        } else {
            this.registerForm = this.formBuilder.group({
                firstName: [null, Validators.required],
                lastName: [null, Validators.required],
                email: [null, {validators: [Validators.required, Validators.email], asyncValidators: existingActiveEmailValidator(this.personControllerService), updateOn: 'blur'}],
                password: [null, Validators.required],
                confirmPassword: [null, Validators.required],
                gender: [null, Validators.required],
                birthdate: [null, Validators.required],
                phoneNumber: [null, Validators.required],
                address: [null, Validators.required],
                selectedPrice: [null, Validators.required]
            }, {validators: passwordMatchValidator});
        }
    }

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    getError(form: FormGroup, controlName: string): ValidationErrors | null {
        const control = form.get(controlName);
        if (!control) {
            return null;
        }
        return control.errors;
    }

    register() {
        this.submitted = true;
        if (this.registerForm!.valid) {
            this.securityService.register(this.toRegisterBean()).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.prepareSubscriptionPayment(this.registerForm!.get('selectedPrice')?.value);
                } else {
                    this.authError = true;
                }
            })
        }
    }

    renew() {
        this.submitted = true;
        if (this.renewForm!.valid) {
            const personBasicInfosDto: PersonBasicInfosDto = {
                id: this.person!.id,
                address: this.renewForm!.get('address')?.value
            };
            this.personControllerService.updatePersonBasicInfos(personBasicInfosDto).subscribe(() => {
                this.prepareSubscriptionPayment(this.renewForm!.get('selectedPrice')?.value);
            });
        }
    }

    private toRegisterBean(): RegisterDto {
        return {
            firstName: this.registerForm!.get('firstName')!.value,
            lastName: this.registerForm!.get('lastName')!.value,
            email: this.registerForm!.get('email')!.value,
            password: this.registerForm!.get('password')!.value,
            gender: this.registerForm!.get('gender')!.value,
            birthdate: this.registerForm!.get('birthdate')!.value,
            phoneNumber: this.registerForm!.get('phoneNumber')!.value,
            address: this.registerForm!.get('address')!.value
        };
    }

    private prepareSubscriptionPayment(selectedPrice: PriceDto): void {
        const cartDto: CartDto = {
            school: {
                id: this.school!.id,
                name: this.school!.name!
            },
            type: 'REGISTRATION_ONLY',
            cartItems: [{
                objectId: selectedPrice.id,
                name: selectedPrice.name,
                quantity: 1
            }],
            successUrl: '/booking/' + this.school!.id + '/result/{CART_ID}/{SESSION_ID}',
            cancelUrl: '/booking/' + this.school!.id + '/planning'
        };

        this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
            console.log('URL Stripe : ' + sessionIdDto.url);
            window.location.href = sessionIdDto.url!;
        });
    }
}
