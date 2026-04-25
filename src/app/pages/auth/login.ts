import {Component} from '@angular/core';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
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

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ButtonModule, CheckboxModule, InputTextModule, PasswordModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ReactiveFormsModule, Message],
    templateUrl:'login.html'
})
export class Login {
    loginForm: FormGroup;
    formSubmitted = false;
    authError: boolean = false;

    constructor(private fb: FormBuilder, private securityService: SecurityService, private router: Router) {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required]]
        });
    }

    login() {
        this.formSubmitted = true;
        this.authError = false;
        if (this.loginForm.valid) {
            this.securityService.authenticate(this.toLoginBean()).subscribe(result => {
                this.formSubmitted = false;
                if (result.success) {
                    this.router.navigate(['']);
                } else {
                    this.authError = true;
                }
                // this.loginForm.reset();
            });
        }
    }

    private toLoginBean(): LoginDto {
        return {
            email: this.loginForm.get('email')!.value,
            password: this.loginForm.get('password')!.value
        };
    }

    isInvalid(controlName: string) {
        const control = this.loginForm.get(controlName);
        return control?.invalid && (control.touched || this.formSubmitted);
    }
}
