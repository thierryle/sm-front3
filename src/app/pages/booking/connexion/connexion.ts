import {Component, inject} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {
    BookListDto,
    CartDto,
    EventControllerService,
    EventIdAndNbStudentsDto,
    LoginDto,
    RegisterDto,
    SessionIdDto,
    StripeControllerService,
    TokenDto
} from "sm-swagger-client";
import {FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText} from "primeng/inputtext";
import {Password} from "primeng/password";
import {Button} from "primeng/button";
import {Message} from "primeng/message";
import {SecurityService} from "@/security/security-service";
import {GradientCard} from "@/pages/common/gradient-card/gradient-card";
import {CodeLabel, ConnexionEnum, genders} from "@/services/referentiel-service";
import {DatePicker} from "primeng/datepicker";
import {Select} from "primeng/select";
import {BaseForm} from "@/pages/common/base-form";
import {LoginFormService} from "@/pages/service/login-form-service";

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
export class Connexion extends BaseForm {
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private securityService = inject(SecurityService);
    private stripeControllerService = inject(StripeControllerService);
    private eventControllerService = inject(EventControllerService);
    private loginFormService = inject(LoginFormService);

    cart?: CartDto = this.router.currentNavigation()?.extras?.state?.['cart'];
    event?: EventIdAndNbStudentsDto = this.router.currentNavigation()?.extras?.state?.['event'];
    bookList?: BookListDto = this.router.currentNavigation()?.extras?.state?.['bookList'];
    danceClasses?: Array<number> = this.router.currentNavigation()?.extras?.state?.['danceClasses'];
    schoolId?: number;

    loginForm: FormGroup;
    registerForm: FormGroup;
    otpForm?: FormGroup;
    authError: boolean = false;
    action: ConnexionEnum = ConnexionEnum.Login;
    connexionEnum: typeof ConnexionEnum = ConnexionEnum;

    readonly genders: CodeLabel[] = genders;

    constructor() {
        super();
        this.route.parent!.params.subscribe(params => {
            this.schoolId = params['schoolId'];
        });

        this.loginForm = this.loginFormService.new();
        this.registerForm = this.loginFormService.newRegister();
    }

    login() {
        this.submitted = true;
        this.authError = false;
        if (this.loginForm.valid) {
            const loginDto: LoginDto = this.loginFormService.toBean(this.loginForm);
            this.securityService.authenticate(loginDto).subscribe(result => {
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
            const registerDto: RegisterDto = this.loginFormService.toRegisterBean(this.loginForm, this.schoolId);
            this.securityService.register(registerDto).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.handleSuccess()
                } else if (result.status === 200) {
                    // Confirmation OTP
                    this.otpForm = this.loginFormService.newOtp(registerDto.email);
                    this.action = ConnexionEnum.Otp;
                } else {
                    this.authError = true;
                }
            });
        }
    }

    confirmOtp() {
        this.submitted = true;
        this.authError = false;
        if (this.otpForm!.valid) {
            const tokenDto: TokenDto = this.loginFormService.toOtpBeanform(this.otpForm!, this.schoolId);
            this.securityService.confirmOtp(tokenDto).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.handleSuccess()
                } else {
                    this.authError = true;
                }
            })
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
}
