import {Component, inject} from '@angular/core';
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {Router, RouterLink} from "@angular/router";
import {CartDto, SessionIdDto, StripeControllerService} from "sm-swagger-client";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators} from "@angular/forms";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText} from "primeng/inputtext";
import {Password} from "primeng/password";
import {Button} from "primeng/button";
import {Message} from "primeng/message";
import {SecurityService} from "@/security/security-service";
import {GradientCard} from "@/pages/common/gradient-card/gradient-card";
import {ConnexionEnum} from "@/services/referentiel-service";

@Component({
    selector: 'app-connexion',
    imports: [
        TabList,
        Tabs,
        Tab,
        TabPanels,
        TabPanel,
        FormsModule,
        InputFrame,
        ReactiveFormsModule,
        InputText,
        Password,
        Button,
        Message,
        GradientCard,
        RouterLink
    ],
    templateUrl: './connexion.html',
    standalone: true,
    styleUrl: './connexion.scss'
})
export class Connexion {
    // private route = inject(ActivatedRoute);
    private router = inject(Router);
    private securityService = inject(SecurityService);
    stripeControllerService = inject(StripeControllerService);

    cartDto: CartDto = this.router.getCurrentNavigation()?.extras?.state?.['cart'];

    formBuilder = inject(FormBuilder);
    loginForm: FormGroup;
    registerForm: FormGroup;
    submitted: boolean = false;
    authError: boolean = false;
    action: ConnexionEnum = ConnexionEnum.Login;
    connexionEnum: typeof ConnexionEnum = ConnexionEnum;

    constructor() {
        this.loginForm = this.formBuilder.group({
            email: [null, [Validators.required, Validators.email]],
            password: [null, Validators.required]
        });

        this.registerForm = this.formBuilder.group({
            firstName: [null, Validators.required],
            lastName: [null, Validators.required],
            email: [null, [Validators.required, Validators.email]],
            password: [null, Validators.required]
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
            this.securityService.authenticate(this.loginForm.get('email')?.value, this.loginForm.get('password')?.value).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    if (this.cartDto) {
                        this.stripeControllerService.createSession(this.cartDto).subscribe((sessionIdDto: SessionIdDto) => {
                            console.log('URL Stripe : ' + sessionIdDto.url);
                            window.location.href = sessionIdDto.url!;
                        });
                    } else {
                        this.router.navigate(['']);
                    }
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
            this.submitted = false;
        }
    }
}
