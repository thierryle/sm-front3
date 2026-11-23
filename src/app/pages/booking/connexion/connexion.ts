import {Component, inject} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {
    BirthdateVerificationDto,
    BookListDto, BookResultDto,
    CartDto, ClassInstanceControllerService,
    EventControllerService,
    EventIdAndNbStudentsDto,
    LoginDto,
    RegisterDto,
    RequestPasswordDto,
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
import {CodeLabel, ConnexionEnum, genders, STRUCTURE_PATH} from "@/services/referentiel-service";
import {DatePicker} from "primeng/datepicker";
import {Select} from "primeng/select";
import {BaseForm} from "@/pages/common/base-form";
import {LoginFormService} from "@/pages/service/login-form-service";
import {Observable} from "rxjs";
import {AuthResult} from "@/security/auth-result";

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
    private classInstanceControllerService = inject(ClassInstanceControllerService);
    private loginFormService = inject(LoginFormService);

    cart?: CartDto = this.router.currentNavigation()?.extras?.state?.['cart'];
    event?: EventIdAndNbStudentsDto = this.router.currentNavigation()?.extras?.state?.['event'];
    bookList?: BookListDto = this.router.currentNavigation()?.extras?.state?.['bookList'];
    danceClasses?: Array<number> = this.router.currentNavigation()?.extras?.state?.['danceClasses'];
    schoolId?: number;

    loginForm: FormGroup;
    registerForm: FormGroup;
    otpForm?: FormGroup;
    forgottenPasswordForm?: FormGroup;
    authError: boolean = false;
    action: ConnexionEnum = ConnexionEnum.Login;
    connexionEnum: typeof ConnexionEnum = ConnexionEnum;
    changingPassword: boolean = false;
    emailRejected: boolean = false;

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
        this.authError = false;
        if (this.registerForm.valid) {
            const registerDto: RegisterDto = this.loginFormService.toRegisterBean(this.registerForm, this.schoolId);
            this.securityService.register(registerDto).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.handleSuccess();
                } else if (result.status === 200) {
                    // Confirmation OTP
                    this.otpForm = this.loginFormService.newOtp(registerDto.email!, false, false);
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
            this.callConfirmOtp().subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.handleSuccess()
                } else {
                    this.authError = true;
                }
            })
        }
    }

    private callConfirmOtp(): Observable<AuthResult> {
        if (this.changingPassword) {
            // Réinitialisation du mot de passe suite à un oubli
            if (this.emailRejected) {
                // Cas où l'adresse e-mail est rejetée par le fournisseur (orange, hotmail, free), vérification par la date de naissance
                const birthdateVerificationDto: BirthdateVerificationDto = this.loginFormService.toBirthdateVerificationBean(this.otpForm!);
                return this.securityService.confirmForgottenPasswordBirthdate(birthdateVerificationDto);
            }
            // Cas normal, vérification par le code OTP
            const tokenDto: TokenDto = this.loginFormService.toOtpBean(this.otpForm!, this.schoolId);
            return this.securityService.confirmForgottenPasswordOtp(tokenDto);
        }
        // Confirmation de l'inscription
        const tokenDto: TokenDto = this.loginFormService.toOtpBean(this.otpForm!, this.schoolId);
        return this.securityService.confirmOtp(tokenDto);
    }

    forgottenPassword() {
        this.forgottenPasswordForm = this.loginFormService.newForgottenPassword();
        this.action = ConnexionEnum.ForgottenPassword;
    }

    validEmail() {
        this.submitted = true;
        this.authError = false;
        if (this.forgottenPasswordForm!.valid) {
            const requestPasswordDto: RequestPasswordDto = this.loginFormService.toForgottenPasswordBean(this.forgottenPasswordForm!);
            this.securityService.requestPassword(requestPasswordDto).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.changingPassword = true;
                    this.emailRejected = requestPasswordDto.email.includes('orange') || requestPasswordDto.email.includes('hotmail') || requestPasswordDto.email.includes('free')
                    this.otpForm = this.loginFormService.newOtp(requestPasswordDto.email, true, this.emailRejected);
                    // this.loginFormService.passwordRequired(this.otpForm!, true);
                    this.action = ConnexionEnum.Otp;
                } else {
                    this.authError = true;
                }
            });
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
            this.handleBookList();
        } else if (this.danceClasses) {
            this.router.navigate([STRUCTURE_PATH, this.schoolId, 'summary'], {state: {danceClasses: this.danceClasses}});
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
            this.router.navigate([STRUCTURE_PATH, this.schoolId, 'result'], {state: {userState: userState}});
        });
    }

    private handleBookList() {
        // On essaie de réserver, mais l'utilisateur n'a peut-être pas d'abonnement
        this.classInstanceControllerService.bookClassInstances(this.bookList!).subscribe((result: BookResultDto) => {
            console.log('bookResult', result);
            if (result.noMoreSubscriptions === true && result.nbBookings === 0) {
                // L'utilisateur n'avait pas d'abonnement
                this.router.navigate([STRUCTURE_PATH, this.schoolId, 'subscription'], {state: {bookList: this.bookList}});
            } else {
                this.router.navigate([STRUCTURE_PATH, this.schoolId, 'result'], {state: {bookResult: result}});
            }
        });
    }
}
