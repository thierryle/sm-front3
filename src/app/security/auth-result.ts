export class AuthResult {
    success: boolean;
    status: number | null = null;
    error: string | null = null;

    constructor(success: boolean, status: number | null, error: string | null = null) {
        this.success = success;
        this.status = status;
        this.error = error;
    }
}
