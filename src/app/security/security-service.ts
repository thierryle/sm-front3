import {inject, Injectable} from '@angular/core';
import {AuthControllerService, LoginDto, PersonDto, RegisterDto, TokenDto} from 'sm-swagger-client';
import {UserPrincipal} from "@/security/user-principal";
import {catchError, Observable, of} from "rxjs";
import {HttpErrorResponse, HttpResponse} from "@angular/common/http";
import {map} from "rxjs/operators";
import {AuthResult} from "@/security/auth-result";

@Injectable({
  providedIn: 'root'
})
export class SecurityService {
    protected key: string = 'auth_app_token';
    // user: BehaviorSubject<UserPrincipal | null> = new BehaviorSubject<UserPrincipal | null>(null);
    authControllerService: AuthControllerService = inject(AuthControllerService);

    authenticate(loginDto: LoginDto): Observable<AuthResult> {
        return this.authControllerService.login(loginDto, 'response').pipe(
            map((reponse: HttpResponse<TokenDto>) => this.handleResponse(reponse)),
            catchError(error => of(this.handleErrorResponse(error))));
    }

    register(registerDto: RegisterDto): Observable<AuthResult> {
        return this.authControllerService.register(registerDto, 'response').pipe(
            map((reponse: HttpResponse<TokenDto>) => this.handleResponse(reponse)),
            catchError(error => of(this.handleErrorResponse(error))));
    }

    confirmOtp(tokenDto: TokenDto): Observable<AuthResult> {
        return this.authControllerService.confirmSimpleRegistration(tokenDto, 'response').pipe(
            map((reponse: HttpResponse<TokenDto>) => this.handleResponse(reponse)),
            catchError(error => of(this.handleErrorResponse(error))));
    }

    protected handleErrorResponse(error: any): AuthResult {
        console.error('Erreur d\'authentification', error);
        if (error instanceof HttpErrorResponse) {
            return new AuthResult(false, error.status, error.message);
        }
        return new AuthResult(false, null, 'Erreur d\'authentification inconnue');
    }

    protected handleResponse(response: HttpResponse<TokenDto>): AuthResult {
        if (!response.body || !response.body.token) {
            return new AuthResult(false, response.status, 'Token non-trouvé');
        }
        // const decoded: string = jwtDecode(response.body.token);
        const userPrincipal: UserPrincipal = UserPrincipal.fromToken(response.body.token);
        if (userPrincipal.status === PersonDto.StatusEnum.Active) {
            localStorage.setItem(this.key, JSON.stringify(userPrincipal));
            return new AuthResult(true, response.status);
        }
        return new AuthResult(false, response.status, 'Personne non-active');
    }

    logout() {
        localStorage.removeItem(this.key);
        // this.user.next(null);
    }

    // isAuthenticated(): Observable<boolean> {
    //     return this.user.pipe(
    //         map((user: UserPrincipal | null)=> user !== null && user.isValid())
    //     );
    // }

    // checkUser(): Observable<UserPrincipal | null> {
    //     return this.user.pipe(
    //         map((user: UserPrincipal | null)=> {
    //             if (user !== null && user.isValid()) {
    //                 return user;
    //             }
    //             return null;
    //         })
    //     );
    // }

    getStoredUser() {
        const raw = localStorage.getItem(this.key);
        if (raw) {
            const userPrincipal: UserPrincipal = UserPrincipal.fromPlain(JSON.parse(raw));
            if (userPrincipal.isValid()) {
                return userPrincipal;
            }
        }
        return null;
    }


}
