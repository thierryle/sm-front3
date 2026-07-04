import {Component, inject} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {
    BookListDto,
    EventControllerService,
    LoginDto,
    PersonControllerService,
    RegisterDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators} from "@angular/forms";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText} from "primeng/inputtext";
import {Password} from "primeng/password";
import {Button} from "primeng/button";
import {Message} from "primeng/message";
import {SecurityService} from "@/security/security-service";
import {GradientCard} from "@/pages/common/gradient-card/gradient-card";
import {CodeLabel, ConnexionEnum, genders} from "@/services/referentiel-service";
import {passwordMatchValidator} from "@/validators/password-match.validator";
import {DatePicker} from "primeng/datepicker";
import {Select} from "primeng/select";
import {existingActiveEmailValidator} from "@/validators/existing-active-email.validator";
import {CartDto, EventIdAndNbStudentsDto, TokenDto} from "sm-swagger-client";

@Component({
    selector: 'app-connexion',
    imports: [
        FormsModule,
        InputFrame,
        ReactiveFormsModule,
        InputText,
        Password,
        Button,
        Message,
        GradientCard,
        RouterLink,
        DatePicker,
        Select
    ],
    templateUrl: './connexion.html',
    standalone: true,
    styleUrl: './connexion.scss'
})
export class Connexion {
    // private route = inject(ActivatedRoute);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private securityService = inject(SecurityService);
    private stripeControllerService = inject(StripeControllerService);
    private personControllerService = inject(PersonControllerService);
    private eventControllerService = inject(EventControllerService);

    // cartDto: CartDto = this.router.getCurrentNavigation()?.extras?.state?.['cart'];
    cart?: CartDto = this.router.currentNavigation()?.extras?.state?.['cart'];
    event?: EventIdAndNbStudentsDto = this.router.currentNavigation()?.extras?.state?.['event'];
    bookList?: BookListDto = this.router.currentNavigation()?.extras?.state?.['bookList'];
    danceClasses?: Array<number> = this.router.currentNavigation()?.extras?.state?.['danceClasses'];
    schoolId: number | undefined;

    formBuilder = inject(FormBuilder);
    loginForm: FormGroup;
    registerForm: FormGroup;
    otpForm: FormGroup;
    submitted: boolean = false;
    authError: boolean = false;
    action: ConnexionEnum = ConnexionEnum.Login;
    connexionEnum: typeof ConnexionEnum = ConnexionEnum;

    readonly genders: CodeLabel[] = genders;

    constructor() {
        this.route.parent!.params.subscribe(params => {
            this.schoolId = params['schoolId'];
        });

        this.loginForm = this.formBuilder.group({
            email: [null, [Validators.required, Validators.email]],
            password: [null, Validators.required]
        });

        this.registerForm = this.formBuilder.group({
            firstName: [null, Validators.required],
            lastName: [null, Validators.required],
            email: [null, {validators: [Validators.required, Validators.email], asyncValidators: existingActiveEmailValidator(this.personControllerService), updateOn: 'blur'}],
            password: [null, Validators.required],
            confirmPassword: [null, Validators.required],
            gender: [null, Validators.required],
            birthdate: [null, Validators.required],
            phoneNumber: [null, Validators.required]
        }, {validators: passwordMatchValidator});

        this.otpForm = this.formBuilder.group({
            otp: [null, Validators.required]
        });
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

    login() {
        this.submitted = true;
        this.authError = false;
        if (this.loginForm.valid) {
            this.securityService.authenticate(this.toLoginBean()).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.handleSuccess();
                } else {
                    this.authError = true;
                }
            });
        }
    }

    register() {
        this.submitted = true;
        if (this.registerForm.valid) {
            this.securityService.register(this.toRegisterBean()).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.handleSuccess()
                } else if (result.status === 200) {
                    // Confirmation OTP
                    this.action = ConnexionEnum.Otp;
                } else {
                    this.authError = true;
                }
            })
        }
    }

    confirmOtp() {
        this.submitted = true;
        this.authError = false;
        if (this.otpForm.valid) {
            this.securityService.confirmOtp(this.toOtpBean()).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.handleSuccess()
                } else {
                    this.authError = true;
                }
            })
        }
    }

    private toLoginBean(): LoginDto {
        return {
            email: this.loginForm.get('email')!.value,
            password: this.loginForm.get('password')!.value
        };
    }

    private toRegisterBean(): RegisterDto {
        return {
            firstName: this.registerForm.get('firstName')!.value,
            lastName: this.registerForm.get('lastName')!.value,
            email: this.registerForm.get('email')!.value,
            password: this.registerForm.get('password')!.value,
            gender: this.registerForm.get('gender')!.value,
            birthdate: this.registerForm.get('birthdate')!.value,
            phoneNumber: this.registerForm.get('phoneNumber')!.value
        };
    }

    private toOtpBean(): TokenDto {
        return {
            email: this.registerForm.get('email')!.value,
            token: this.otpForm.get('otp')!.value,
            schoolId: this.schoolId
        }
    }

    /**
     * Avant de se connecter ou de s'inscrire, l'utilisateur avait éventuellement sélectionné un événement ou un cours.
     * @private
     */
    private handleSuccess() {
        if (this.cart) {
            this.handleCart();
        } else if (this.event) {
            this.handleEvent();
        } else if (this.bookList) {
            this.router.navigate(['booking', this.schoolId, 'subscription'], {state: {bookList: this.bookList}});
        } else if (this.danceClasses) {
            this.router.navigate(['booking', this.schoolId, 'summary'], {state: {danceClasses: this.danceClasses}});
        } else {
            this.router.navigate(['']);
        }
    }

    private handleCart() {
        this.stripeControllerService.createSession(this.cart!).subscribe((sessionIdDto: SessionIdDto) => {
            console.log('URL Stripe : ' + sessionIdDto.url);
            window.location.href = sessionIdDto.url!;
        });
    }

    private handleEvent() {
        this.eventControllerService.bookEvent(this.event!).subscribe((userState: string) => {
            this.router.navigate(['booking', this.schoolId, 'result'], {state: {userState: userState}});
        });
    }

    // private getDate(date: Date): string {
    //     const result = new Date();
    //     result.setUTCFullYear(date.getFullYear());
    //     result.setUTCMonth(date.getMonth(), date.getDate());
    //     return result.toISOString();
    // }
}
