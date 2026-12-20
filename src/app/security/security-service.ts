import {inject, Injectable, signal} from '@angular/core';
import {
    AuthControllerService, BirthdateVerificationDto,
    IdDto, ImageControllerService, ImageDetailDto,
    LoginDto,
    PersonDto,
    RegisterDto,
    RequestPasswordDto,
    TokenDto
} from 'sm-swagger-client';
import {UserPrincipal} from "@/security/user-principal";
import {catchError, Observable, of} from "rxjs";
import {HttpErrorResponse, HttpResponse} from "@angular/common/http";
import {map} from "rxjs/operators";
import {AuthResult} from "@/security/auth-result";

@Injectable({
  providedIn: 'root'
})
export class SecurityService {
    // user: BehaviorSubject<UserPrincipal | null> = new BehaviorSubject<UserPrincipal | null>(null);
    private authControllerService: AuthControllerService = inject(AuthControllerService);
    private imageControllerService = inject(ImageControllerService);

    private key: string = 'auth_app_token';
    private backupKey: string = 'backup_auth_app_token';
    // backupToken?: string;
    viewAsMode = signal<boolean>(localStorage.getItem(this.backupKey) !== null);
    avatarData = signal<string | undefined>(undefined);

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

    viewAs(personId: number): Observable<UserPrincipal | null> {
        const idDto: IdDto = {
            id: personId
        };
        return this.authControllerService.viewAs(idDto).pipe(
            map((token: TokenDto) => {
                const userPrincipal: UserPrincipal = UserPrincipal.fromToken(token.token!);
                if (userPrincipal.status === PersonDto.StatusEnum.Active) {
                    // this.backupToken = localStorage.getItem(this.key)!;
                    localStorage.setItem(this.backupKey, localStorage.getItem(this.key)!);
                    localStorage.setItem(this.key, JSON.stringify(userPrincipal));
                    this.viewAsMode.set(true);
                    return userPrincipal;
                }
                return null;
            })
        );
    }

    stopViewAs() {
        localStorage.setItem(this.key, localStorage.getItem(this.backupKey)!);
        localStorage.removeItem(this.backupKey);
        this.viewAsMode.set(false);
    }

    /**
     * Demande de réinitialisation du mot de passe pour l'utilisateur.
     * @param requestPasswordDto
     */
    requestPassword(requestPasswordDto: RequestPasswordDto): Observable<AuthResult> {
        return this.authControllerService.requestPassword(requestPasswordDto, 'response').pipe(
            map((reponse: HttpResponse<void>) => new AuthResult(true, reponse.status)),
            catchError(error => of(this.handleErrorResponse(error))));
    }

    /**
     * Confirme le code OTP pour la réinitialisation du mot de passe.
     * @param tokenDto
     */
    confirmForgottenPasswordOtp(tokenDto: TokenDto): Observable<AuthResult> {
        return this.authControllerService.confirmValidationCodePassword(tokenDto, 'response').pipe(
            map((reponse: HttpResponse<TokenDto>) => this.handleResponse(reponse)),
            catchError(error => of(this.handleErrorResponse(error))));
    }

    /**
     * Confirme la date de naissance pour la réinitialisation du mot de passe.
     * @param birthdateVerificationDto
     */
    confirmForgottenPasswordBirthdate(birthdateVerificationDto: BirthdateVerificationDto): Observable<AuthResult> {
        return this.authControllerService.confirmBirthdate(birthdateVerificationDto, 'response').pipe(
            map((reponse: HttpResponse<TokenDto>) => this.handleResponse(reponse)),
            catchError(error => of(this.handleErrorResponse(error))));
    }

    private handleErrorResponse(error: any): AuthResult {
        console.error('Erreur d\'authentification', error);
        if (error instanceof HttpErrorResponse) {
            return new AuthResult(false, error.status, error.message);
        }
        return new AuthResult(false, null, 'Erreur d\'authentification inconnue');
    }

    private handleResponse(response: HttpResponse<TokenDto>): AuthResult {
        if (!response.body || !response.body.token) {
            return new AuthResult(false, response.status, 'Token non-trouvé');
        }
        // const decoded: string = jwtDecode(response.body.token);
        const userPrincipal: UserPrincipal = UserPrincipal.fromToken(response.body.token);
        if (userPrincipal.status === PersonDto.StatusEnum.Active) {
            localStorage.setItem(this.key, JSON.stringify(userPrincipal));
            this.getAvatar(userPrincipal.id!);
            return new AuthResult(true, response.status);
        }
        return new AuthResult(false, response.status, 'Personne non-active');
    }

    logout() {
        this.avatarData.set(undefined);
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

    getStoredUser(): UserPrincipal | null {
        const raw = localStorage.getItem(this.key);
        if (raw) {
            const userPrincipal: UserPrincipal = UserPrincipal.fromPlain(JSON.parse(raw));
            if (userPrincipal.isValid()) {
                return userPrincipal;
            }
        }
        return null;
    }

    refreshToken(): Observable<AuthResult> {
        const tokenDto: TokenDto = {};
        return this.authControllerService.refreshToken(tokenDto, 'response').pipe(
            map((reponse: HttpResponse<TokenDto>) => this.handleResponse(reponse)),
            catchError(error => of(this.handleErrorResponse(error))));
    }

    getAvatar(userId: number) {
        this.imageControllerService.findThumbnailByPersonId(userId).subscribe((image: ImageDetailDto) => {
            if (image) {
                this.avatarData.set(`data:${image.contentType};base64,${image.data}`);
            }
        });
    }
}
