import {GrantedAuthority} from "@/security/granted-authority";
import {jwtDecode} from 'jwt-decode';
import {PersonDto} from "sm-swagger-client";

export class UserPrincipal {
    id: number | null = null;
    firstName: string | null = null;
    lastName: string | null = null;
    email: string | null = null;
    authorities: GrantedAuthority[] | null = null;
    expirationDate: Date | null = null;
    status: PersonDto.StatusEnum | null = null;
    token: string | null = null;

    public static fromToken(token: string): UserPrincipal {
        const user: UserPrincipal = new UserPrincipal();
        user.token = token;

        const payload: any = jwtDecode(token);
        user.id = +payload.sub;
        user.firstName = payload.firstName;
        user.lastName = payload.lastName;
        user.email = payload.email;
        user.status = payload.status;
        if (payload.scopes) {
            // user.authorities = payload.scopes.map((scope: any) => new GrantedAuthority(scope.authority, scope.schoolId));
            const roleHierarchy = ['ADMIN', 'DIRECTOR', 'TEACHER', 'STUDENT', 'CONTACT'];
            const authorities: GrantedAuthority[] = payload.scopes.map((scope: any) => new GrantedAuthority(scope.authority, scope.schoolId));
            user.authorities = authorities.sort((a, b) => roleHierarchy.indexOf(a.authority) - roleHierarchy.indexOf(b.authority));
        }
        if (payload.exp) {
            user.expirationDate = new Date();
            user.expirationDate.setUTCSeconds(payload.exp); // 'cause jwt token are set in seconds
        }
        return user;
    }

    public static fromPlain(plain: any): UserPrincipal {
        const user: UserPrincipal = Object.assign(new UserPrincipal(), plain);
        user.expirationDate = new Date(plain.expirationDate);
        return user;
    }

    // constructor(payload: any) {
    //     this.id = +payload.sub;
    //     this.firstName = payload.firstName;
    //     this.lastName = payload.lastName;
    //     this.email = payload.email;
    //     if (payload.scopes) {
    //         this.authorities = payload.scopes.map((scope: any) => new GrantedAuthority(scope.authority, scope.schoolId));
    //     }
    //     if (payload.exp) {
    //         this.expirationDate = new Date();
    //         this.expirationDate.setUTCSeconds(payload.exp); // 'cause jwt token are set in seconds
    //     }
    // }

    isValid(): boolean {
        return !this.expirationDate || new Date() < this.expirationDate;
    }

    hasRole(role: string): boolean {
        return this.authorities?.find((authority: GrantedAuthority) => authority.authority === role) !== undefined;
    }

    getMainSchool(): number | undefined {
        // const sortedAuthorities = this.authorities?.sort((a, b) => {
        //     const roleHierarchy = ['ADMIN', 'DIRECTOR', 'TEACHER', 'STUDENT', 'CONTACT'];
        //     return roleHierarchy.indexOf(a.authority) - roleHierarchy.indexOf(b.authority);
        // });
        // return sortedAuthorities?.find((authority: GrantedAuthority) => authority.schoolId !== null)?.schoolId;
        return this.authorities?.find((authority: GrantedAuthority) => authority.schoolId !== null)?.schoolId;
    }

    getMainRole(): string | undefined {
        return this.authorities?.[0].authority;
    }
}
