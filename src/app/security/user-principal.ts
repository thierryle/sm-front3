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

    // constructor(token?: string) {
    //     if (token) {
    //         this.token = token;
    //         const payload: any = jwtDecode(token);
    //         this.id = +payload.sub;
    //         this.firstName = payload.firstName;
    //         this.lastName = payload.lastName;
    //         this.email = payload.email;
    //         this.status = payload.status;
    //         if (payload.scopes) {
    //             this.authorities = payload.scopes.map((scope: any) => new GrantedAuthority(scope.authority, scope.schoolId));
    //         }
    //         if (payload.exp) {
    //             this.expirationDate = new Date();
    //             this.expirationDate.setUTCSeconds(payload.exp); // 'cause jwt token are set in seconds
    //         }
    //     }
    // }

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
            user.authorities = payload.scopes.map((scope: any) => new GrantedAuthority(scope.authority, scope.schoolId));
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

  // /**
  //  * Retourne le rôle le plus élevé.
  //  */
  // getRoleCode(): string {
  //   const maxScope: Scope = this.scopes.reduce((accumulator, currentValue) =>
  //     this.greaterEquals(accumulator, currentValue) ? accumulator : currentValue
  //   );
  //   return maxScope.authority;
  // }
  //
  // getMainSchool(): number {
  //   const maxScope: Scope = this.scopes.reduce((accumulator, currentValue) =>
  //     this.greaterEquals(accumulator, currentValue) ? accumulator : currentValue
  //   );
  //   return maxScope.schoolId;
  // }
  //
  // private greaterEquals(scope1: Scope, scope2: Scope): boolean {
  //   if (scope1.authority === 'ADMIN') {
  //     return true;
  //   }
  //   if (scope2.authority === 'ADMIN') {
  //     return false;
  //   }
  //
  //   if (scope1.authority === 'DIRECTOR') {
  //     if (scope2.authority !== 'DIRECTOR') {
  //       return true;
  //     }
  //     return scope1.schoolId !== null;
  //   }
  //   if (scope2.authority === 'DIRECTOR') {
  //     return false;
  //   }
  //
  //   if (scope1.authority === 'TEACHER') {
  //     if (scope2.authority !== 'TEACHER') {
  //       return true;
  //     }
  //     return scope1.schoolId !== null;
  //   }
  //   if (scope2.authority === 'TEACHER') {
  //     return false;
  //   }
  //
  //   if (scope1.authority === 'STUDENT') {
  //     if (scope2.authority !== 'STUDENT') {
  //       return true;
  //     }
  //     return scope1.schoolId !== null;
  //   }
  //   if (scope2.authority === 'STUDENT') {
  //     return false;
  //   }
  //
  //   if (scope1.authority === 'CONTACT') {
  //     if (scope2.authority !== 'CONTACT') {
  //       return true;
  //     }
  //   }
  //   if (scope2.authority === 'CONTACT') {
  //     return false;
  //   }
  //   return false;
  // }
}
