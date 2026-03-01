/**
 * Correspond côté backend à SmGrantedAuthority : rôle dans une école.
 */
export class GrantedAuthority {
  authority: string;
  schoolId: number | null = null;

  constructor(authority: string, schoolId: number | null) {
      this.authority = authority;
      this.schoolId = schoolId;
  }
}
