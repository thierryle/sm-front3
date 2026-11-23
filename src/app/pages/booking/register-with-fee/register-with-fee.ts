import {Component, computed, inject, input} from '@angular/core';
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
import {FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {CodeLabel, genders, STRUCTURE_PATH} from "@/services/referentiel-service";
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
import {FileUpload} from "primeng/fileupload";
import {RegistrationFormService} from "@/pages/service/registration-form-service";
import {BaseForm} from "@/pages/common/base-form";
import {map} from "rxjs/operators";
import {toSignal} from "@angular/core/rxjs-interop";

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
        RadioButton,
        FileUpload
    ],
    templateUrl: './register-with-fee.html',
    styleUrl: './register-with-fee.scss',
    standalone: true
})
export class RegisterWithFee extends BaseForm{
    private route = inject(ActivatedRoute);
    private securityService = inject(SecurityService);
    private registrationFormService = inject(RegistrationFormService);
    private stripeControllerService = inject(StripeControllerService);
    private personControllerService = inject(PersonControllerService);

    // Resolver
    // school: SchoolWithPricesAndClosedDatesDto = this.route.parent!.snapshot.data['school'];
    // prices: PriceDto[] | undefined;
    // school = toSignal(this.route.parent!.data.pipe(map(data => data['school'] as SchoolWithPricesAndClosedDatesDto)));
    user = input<UserPrincipal | null>(null);
    school = input.required<SchoolWithPricesAndClosedDatesDto>();
    prices = computed(() => this.school()?.prices?.filter(price => price.subscriptionType === 'REGISTRATION_ONLY'));
    renewPrices = computed(() => this.school()?.prices?.filter(price => (price.newcomer === undefined || !price.newcomer) && price.subscriptionType === 'REGISTRATION_ONLY'));

    registerForm: FormGroup | undefined;
    renewForm: FormGroup | undefined;
    authError: boolean = false;

    // user: UserPrincipal | null = this.route.parent!.snapshot.data['user'];
    person: PersonDetailDto | undefined;

    readonly genders: CodeLabel[] = genders;

    constructor() {
        super();
        if (this.user()) {
            this.personControllerService.findConnectedPerson().subscribe((person: PersonDetailDto)=> {
                this.person = person;
                this.renewForm = this.registrationFormService.newRenew(person);
            });
        } else {
            this.registerForm = this.registrationFormService.new();
        }
    }

    register() {
        this.submitted = true;
        if (this.registerForm!.valid) {
            const registerDto: RegisterDto = this.registrationFormService.toBean(this.registerForm!);
            this.securityService.register(registerDto).subscribe(result => {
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
            const personBasicInfosDto: PersonBasicInfosDto = this.registrationFormService.toRenewBean(this.person!.id!, this.renewForm!);
            this.personControllerService.updatePersonBasicInfos(personBasicInfosDto).subscribe(() => {
                this.submitted = false;
                this.prepareSubscriptionPayment(this.renewForm!.get('selectedPrice')?.value);
            });
        }
    }

    private prepareSubscriptionPayment(selectedPrice: PriceDto): void {
        const cartDto: CartDto = {
            school: {
                id: this.school()!.id,
                name: this.school()!.name!
            },
            type: 'REGISTRATION_ONLY',
            cartItems: [{
                objectId: selectedPrice.id,
                name: selectedPrice.name,
                quantity: 1
            }],
            successUrl: `/${STRUCTURE_PATH}/${this.school()!.id}/result/{CART_ID}/{SESSION_ID}`,
            cancelUrl: `/${STRUCTURE_PATH}/${this.school()!.id}`,
            attachment: this.registerForm ? this.registerForm.get('attachment')?.value : this.renewForm!.get('attachment')?.value,
            attachmentName: this.registerForm ? this.registerForm.get('attachmentName')?.value : this.renewForm!.get('attachmentName')?.value
        };

        this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
            console.log('URL Stripe : ' + sessionIdDto.url);
            window.location.href = sessionIdDto.url!;
        });
    }

    onSelectedFiles(form: FormGroup, event: any) {
        const file: File = event.currentFiles[0];
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const base64String = (<string>reader.result).split(',')[1];
            // const contentType = (<string>reader.result).substring((<string>reader.result).indexOf(':') + 1, (<string>reader.result).indexOf(';'));
            form.patchValue({
                attachment: base64String,
                attachmentName: file.name
            });
        }
    }

    onPriceChange(form: FormGroup) {
        const selectedPrice: PriceDto = form.get('selectedPrice')?.value;
        if (selectedPrice && selectedPrice.attachment === true) {
            form.get('attachment')?.setValidators([Validators.required]);
        } else {
            form.get('attachment')?.clearValidators();
        }
        form.get('attachment')?.updateValueAndValidity();
    }
}
