import {AbstractControl, AsyncValidatorFn, ValidationErrors} from "@angular/forms";
import {Observable, of} from "rxjs";
import {inject} from "@angular/core";
import {PersonControllerService} from "sm-swagger-client";
import {map} from "rxjs/operators";

export const existingEmailValidator = (personId: number | undefined): AsyncValidatorFn => {
    const personControllerService = inject(PersonControllerService);

    return (control: AbstractControl): Observable<ValidationErrors | null> => {
        if (!control.value || !(control.value as string).includes('@') || control.pristine) {
            return of(null);
        }
        return personControllerService.findPersonIdByEmail(control.value).pipe(
            map((foundPersonId: number) => {
                if (foundPersonId) {
                    // Adresse e-mail trouvée : appartient-elle à la personne en cours de modification ?
                    if (personId && foundPersonId === personId) {
                        return null;
                    }
                    return { "emailExists": true };
                }
                return null;
            })
        );
    }
}
