/**
 * Correspond côté backend à SmGrantedAuthority : rôle dans une école.
 */
export class GrantedAuthority {
  authority: string;
  schoolId?: number;

  constructor(authority: string, schoolId: number | undefined) {
      this.authority = authority;
      this.schoolId = schoolId;
  }
}
