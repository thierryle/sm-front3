import {Component, inject} from '@angular/core';
import {FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {Router, RouterModule} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {CheckboxModule} from 'primeng/checkbox';
import {InputTextModule} from 'primeng/inputtext';
import {PasswordModule} from 'primeng/password';
import {RippleModule} from 'primeng/ripple';
import {AppFloatingConfigurator} from '@/layout/component/app.floatingconfigurator';
import {Message} from "primeng/message";
import {SecurityService} from "@/security/security-service";
import {LoginDto} from "sm-swagger-client";
import {GradientCard} from "@/pages/common/gradient-card/gradient-card";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {BaseForm} from "@/pages/common/base-form";
import {LoginFormService} from "@/pages/service/login-form-service";

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ButtonModule, CheckboxModule, InputTextModule, PasswordModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ReactiveFormsModule, Message, GradientCard, InputFrame],
    templateUrl:'login.html'
})
export class Login extends BaseForm {
    private loginFormService = inject(LoginFormService);
    private securityService = inject(SecurityService);
    private router = inject(Router);
    loginForm: FormGroup;
    authError: boolean = false;

    constructor() {
        super();
        this.loginForm = this.loginFormService.new();
    }

    login() {
        this.submitted = true;
        this.authError = false;
        if (this.loginForm.valid) {
            const loginDto: LoginDto = this.loginFormService.toBean(this.loginForm);
            this.securityService.authenticate(loginDto).subscribe(result => {
                this.submitted = false;
                if (result.success) {
                    this.router.navigate(['']);
                } else {
                    this.authError = true;
                }
                // this.loginForm.reset();
            });
        }
    }

    // isInvalid(controlName: string) {
    //     const control = this.loginForm.get(controlName);
    //     return control?.invalid && (control.touched || this.submitted);
    // }
    //
    // getError(controlName: string): ValidationErrors | null {
    //     const control = this.loginForm.get(controlName);
    //     if (!control) {
    //         return null;
    //     }
    //     return control.errors;
    // }
}
